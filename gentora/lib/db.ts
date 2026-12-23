/**
 * Server-side data access for Cloudflare D1 (binding "DB", see wrangler.jsonc).
 * When no database is bound (plain `next dev` / `next build`), reads fall back to the
 * starter catalogue in data/products.ts so the storefront still renders.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { products as seedProducts } from "@/data/products";
import type { Order, OrderLine, OrderStatus, Product } from "@/lib/types";

/* Minimal D1 types (avoids a dependency on @cloudflare/workers-types) */
interface D1Result<T> { results: T[] }
interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
export interface D1 { prepare(sql: string): D1Stmt; batch(s: D1Stmt[]): Promise<unknown> }

export async function getDB(): Promise<D1 | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return ((env as unknown as { DB?: D1 }).DB) ?? null;
  } catch {
    return null;
  }
}

export async function requireDB(): Promise<D1> {
  const db = await getDB();
  if (!db) throw new Error("Database is not connected (D1 binding DB missing).");
  return db;
}

const parse = <T,>(v: unknown, fallback: T): T => {
  if (typeof v !== "string" || !v) return fallback;
  try { return JSON.parse(v) as T; } catch { return fallback; }
};

type Row = Record<string, unknown>;

export function rowToProduct(r: Row): Product {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    category: r.category as Product["category"],
    price: Number(r.price),
    compareAt: r.compare_at == null ? undefined : Number(r.compare_at),
    badge: (r.badge as Product["badge"]) || undefined,
    isNew: !!r.is_new,
    isBestSeller: !!r.is_best_seller,
    images: parse<string[]>(r.images, []),
    colors: parse(r.colors, []),
    sizes: r.sizes == null ? undefined : parse<string[]>(r.sizes, []),
    short: String(r.short ?? ""),
    description: String(r.description ?? ""),
    specs: parse(r.specs, []),
    rating: Number(r.rating ?? 4.8),
    stock: Number(r.stock ?? 0),
    active: !!r.active,
  };
}

/* ---------------- products ---------------- */

export async function listProducts(opts: { includeInactive?: boolean } = {}): Promise<Product[]> {
  const db = await getDB();
  if (!db) return seedProducts;
  try {
    const { results } = await db
      .prepare(`SELECT * FROM products ${opts.includeInactive ? "" : "WHERE active = 1"} ORDER BY sort ASC, created_at DESC`)
      .all<Row>();
    // Nothing imported yet: the storefront shows the starter catalogue (the admin still sees the empty list).
    if (!results.length && !opts.includeInactive) {
      const n = await db.prepare("SELECT COUNT(*) AS n FROM products").first<{ n: number }>();
      if (!n?.n) return seedProducts;
    }
    return results.map(rowToProduct);
  } catch {
    return seedProducts; // tables not created yet
  }
}

export async function getProductBySlug(slug: string) {
  return (await listProducts()).find((p) => p.slug === slug);
}

export async function getProductRow(id: string) {
  const db = await requireDB();
  const r = await db.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<Row>();
  return r ? rowToProduct(r) : null;
}

export async function saveProduct(p: Product & { sort?: number }) {
  const db = await requireDB();
  await db
    .prepare(
      `INSERT INTO products (id, slug, name, category, price, compare_at, badge, is_new, is_best_seller, images, colors, sizes, short, description, specs, rating, stock, active, sort)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, COALESCE(?19, (SELECT COALESCE(MAX(sort), 0) + 1 FROM products)))
       ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, name = excluded.name, category = excluded.category, price = excluded.price,
         compare_at = excluded.compare_at, badge = excluded.badge, is_new = excluded.is_new, is_best_seller = excluded.is_best_seller,
         images = excluded.images, colors = excluded.colors, sizes = excluded.sizes, short = excluded.short, description = excluded.description,
         specs = excluded.specs, rating = excluded.rating, stock = excluded.stock, active = excluded.active, updated_at = datetime('now')`
    )
    .bind(
      p.id, p.slug, p.name, p.category, p.price, p.compareAt ?? null, p.badge ?? null, p.isNew ? 1 : 0, p.isBestSeller ? 1 : 0,
      JSON.stringify(p.images), JSON.stringify(p.colors), p.sizes ? JSON.stringify(p.sizes) : null, p.short, p.description,
      JSON.stringify(p.specs), p.rating, p.stock ?? 0, p.active === false ? 0 : 1, p.sort ?? null
    )
    .run();
}

export async function deleteProduct(id: string) {
  const db = await requireDB();
  await db.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
}

/* ---------------- orders ---------------- */

function rowToOrder(r: Row): Order {
  return {
    id: String(r.id),
    status: r.status as OrderStatus,
    customer: parse(r.customer, { name: "", email: "", phone: "", address: "", city: "", area: "" }),
    payment: String(r.payment),
    items: parse<OrderLine[]>(r.items, []),
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    total: Number(r.total),
    note: (r.note as string) ?? null,
    createdAt: String(r.created_at),
  };
}

export async function createOrder(o: Omit<Order, "createdAt" | "status">) {
  const db = await requireDB();
  await db
    .prepare("INSERT INTO orders (id, status, customer, payment, items, subtotal, shipping, total) VALUES (?, 'pending', ?, ?, ?, ?, ?, ?)")
    .bind(o.id, JSON.stringify(o.customer), o.payment, JSON.stringify(o.items), o.subtotal, o.shipping, o.total)
    .run();
}

export async function listOrders(limit = 200) {
  const db = await requireDB();
  const { results } = await db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT ?").bind(limit).all<Row>();
  return results.map(rowToOrder);
}

export async function getOrder(id: string) {
  const db = await requireDB();
  const r = await db.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Row>();
  return r ? rowToOrder(r) : null;
}

export async function setOrderStatus(id: string, status: OrderStatus, note?: string) {
  const db = await requireDB();
  await db.prepare("UPDATE orders SET status = ?, note = COALESCE(?, note), updated_at = datetime('now') WHERE id = ?").bind(status, note ?? null, id).run();
}
