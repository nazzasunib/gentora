"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminCount, createAdmin, currentAdmin, endSession, startSession, verifyLogin } from "@/lib/auth";
import { deleteProduct, getProductRow, saveDesign, saveProduct, setOrderStatus } from "@/lib/db";
import { cleanDesign, type Design } from "@/lib/design";
import { CATEGORY_IDS, LEGACY_PHOTOS, OLD_SAMPLE_BAGS, products as starterProducts } from "@/data/products";
import type { OrderStatus, Product } from "@/lib/types";

export type FormState = { error?: string; ok?: string } | undefined;

async function guard() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const lines = (v: string) => v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 80);

/** Colours from the admin form: JSON from the colour editor (older forms sent "Name #hex" lines). null = unreadable. */
function parseColors(v: string): Product["colors"] | null {
  if (!v) return [];
  if (!v.startsWith("[")) return lines(v).map((l) => { const m = l.match(/^(.*?)\s*(#[0-9a-f]{6})$/i); return m ? { name: m[1].trim(), hex: m[2] } : { name: l, hex: "#777777" }; });
  try {
    const raw = JSON.parse(v) as unknown[];
    if (!Array.isArray(raw)) return null;
    const seen = new Set<string>();
    return raw.slice(0, 20).flatMap((x) => {
      const c = x as { name?: unknown; hex?: unknown; stock?: unknown; images?: unknown };
      const hex = String(c.hex ?? "");
      let name = String(c.name ?? "").trim().slice(0, 40);
      if (!name || !/^#[0-9a-f]{6}$/i.test(hex)) return [];
      // two colours with one name can't be told apart in the cart: number the repeat
      for (let k = 2, base = name; seen.has(name.toLowerCase()); k++) name = `${base} ${k}`;
      seen.add(name.toLowerCase());
      const stock = c.stock == null || c.stock === "" ? undefined : Math.max(0, Math.round(Number(c.stock) || 0));
      const images = Array.isArray(c.images) ? c.images.map(String).filter(Boolean).slice(0, 12) : [];
      return [{ name, hex: hex.toLowerCase(), ...(stock != null ? { stock } : {}), ...(images.length ? { images } : {}) }];
    });
  } catch {
    return null;
  }
}

/* ---------------- auth ---------------- */

export async function setupAction(_: FormState, f: FormData): Promise<FormState> {
  if ((await adminCount()) !== 0) return { error: "An admin account already exists. Please sign in." };
  const email = str(f, "email"), name = str(f, "name"), password = String(f.get("password") ?? ""), confirm = String(f.get("confirm") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 10) return { error: "Use at least 10 characters for the password." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  await createAdmin(email, name, password);
  const id = await verifyLogin(email, password);
  if (id) await startSession(id);
  redirect("/admin");
}

export async function loginAction(_: FormState, f: FormData): Promise<FormState> {
  const id = await verifyLogin(str(f, "email"), String(f.get("password") ?? ""));
  if (!id) return { error: "Email or password is incorrect." };
  await startSession(id);
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

/* ---------------- products ---------------- */

export async function saveProductAction(_: FormState, f: FormData): Promise<FormState> {
  await guard();
  const id = str(f, "id") || `p${Date.now().toString(36)}`;
  const name = str(f, "name");
  const category = str(f, "category") as Product["category"];
  const price = Number(str(f, "price"));
  const compareAt = str(f, "compareAt") ? Number(str(f, "compareAt")) : undefined;
  const cost = str(f, "cost") ? Number(str(f, "cost")) : undefined;
  if (name.length < 2) return { error: "Product name is required." };
  if (!CATEGORY_IDS.includes(category)) return { error: "Choose a category." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Enter a valid price." };
  if (compareAt !== undefined && (!Number.isFinite(compareAt) || compareAt <= price)) return { error: "“Compare at” must be higher than the price (or left empty)." };
  if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) return { error: "Enter a valid buying price (or leave it empty)." };
  const okUrl = (u: string) => /^https:\/\/|^\/(media|products|brand)\//.test(u);
  const colors = parseColors(str(f, "colors"));
  if (colors === null) return { error: "Some colour details could not be read. Please check the colours." };
  let images = lines(str(f, "images"));
  if (!images.length) images = colors.flatMap((c) => c.images ?? []).slice(0, 12); // only colour photos: use them as the main photos
  if (!images.length) return { error: "Add at least one photo." };
  if ([...images, ...colors.flatMap((c) => c.images ?? [])].some((u) => !okUrl(u))) return { error: "Photo links must start with https:// (or be uploaded here)." };
  const counted = colors.filter((c) => c.stock != null);

  const existing = str(f, "id") ? await getProductRow(id) : null;
  const product: Product = {
    id,
    slug: slugify(str(f, "slug") || name),
    name,
    category,
    price: Math.round(price),
    compareAt: compareAt ? Math.round(compareAt) : undefined,
    badge: (str(f, "badge") || undefined) as Product["badge"],
    isNew: f.get("isNew") === "on",
    isBestSeller: f.get("isBestSeller") === "on",
    active: f.get("active") === "on",
    images,
    colors,
    sizes: str(f, "sizes") ? str(f, "sizes").split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    short: str(f, "short"),
    description: str(f, "description"),
    specs: lines(str(f, "specs")).map((l) => {
      const i = l.indexOf(":");
      return i > 0 ? { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : { label: l, value: "" };
    }),
    rating: existing?.rating ?? 4.8,
    // with a count per colour, the stock is their total
    stock: counted.length ? counted.reduce((n, c) => n + (c.stock ?? 0), 0) : Math.max(0, Math.round(Number(str(f, "stock") || 0))),
    cost: cost === undefined ? undefined : Math.round(cost),
  };
  try {
    await saveProduct(product);
  } catch (e) {
    const msg = String(e);
    return { error: msg.includes("UNIQUE") ? "Another product already uses this URL slug. Change the slug." : "Could not save the product. Please try again." };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/products?saved=${encodeURIComponent(product.name)}`);
}

export async function deleteProductAction(f: FormData) {
  await guard();
  await deleteProduct(str(f, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/products?deleted=1");
}

export async function toggleProductAction(f: FormData) {
  await guard();
  const p = await getProductRow(str(f, "id"));
  if (p) await saveProduct({ ...p, active: !p.active });
  revalidatePath("/", "layout");
}

/** Copies the built-in starter catalogue into the database (products that are missing), and refreshes old sample photos. */
export async function importStarterAction() {
  await guard();
  for (let i = 0; i < starterProducts.length; i++) {
    const p = starterProducts[i];
    const row = await getProductRow(p.id);
    if (!row) await saveProduct({ ...p, stock: p.stock ?? 20, sort: i + 1 });
    // An imported sample that still has its old photo gets the new photo and text. Name, price and stock stay as they are.
    else if (LEGACY_PHOTOS[p.id] && row.images[0]?.includes(LEGACY_PHOTOS[p.id])) await saveProduct({ ...row, images: p.images, colors: p.colors, short: p.short, description: p.description, specs: p.specs });
  }
  // The placeholder bags are not real stock: hide them (they stay in the admin and can be shown again).
  for (const id of OLD_SAMPLE_BAGS) {
    const row = await getProductRow(id);
    if (row?.active) await saveProduct({ ...row, active: false });
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=Starter%20catalogue");
}

/* ---------------- orders ---------------- */

const STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function orderStatusAction(f: FormData) {
  await guard();
  const status = str(f, "status") as OrderStatus;
  if (!STATUSES.includes(status)) return;
  await setOrderStatus(str(f, "id"), status, str(f, "note") || undefined);
  revalidatePath("/admin", "layout");
}

/* ---------------- web design ---------------- */

export async function saveDesignAction(_: FormState, f: FormData): Promise<FormState> {
  await guard();
  const d: Design = cleanDesign({ hero: str(f, "hero"), card: str(f, "card"), bg: str(f, "bg"), fg: str(f, "fg"), accent: str(f, "accent") } as Partial<Design>);
  try {
    await saveDesign(d);
  } catch {
    return { error: "Could not save the design. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: "Saved. The live site now uses this design." };
}
