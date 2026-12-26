/**
 * Server-side data access for Cloudflare D1 (binding "DB", see wrangler.jsonc).
 * When no database is bound (plain `next dev` / `next build`), reads fall back to the
 * starter catalogue in data/products.ts so the storefront still renders.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { products as seedProducts } from "@/data/products";
import type { Order, OrderLine, OrderStatus, Product } from "@/lib/types";
import { DEFAULT_DESIGN, cleanDesign, type Design } from "@/lib/design";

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

export function rowToProduct(r: Row, withCost = false): Product {
  return {
    ...(withCost && r.cost != null ? { cost: Number(r.cost) } : {}),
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

/** Adds columns and tables that came after the first release (safe to call often: runs once per worker). */
let schemaOk: Promise<void> | null = null;
export function ensureSchema(db: D1) {
  schemaOk ??= (async () => {
    try { await db.prepare("SELECT cost FROM products LIMIT 1").all(); }
    catch { try { await db.prepare("ALTER TABLE products ADD COLUMN cost INTEGER").run(); } catch { /* added meanwhile */ } }
    await db.prepare("CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, data TEXT NOT NULL, size INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
  })().catch((e) => { schemaOk = null; throw e; });
  return schemaOk;
}

/** Storefront reads never include the buying price; pass withCost only in the admin and at checkout. */
export async function listProducts(opts: { includeInactive?: boolean; withCost?: boolean } = {}): Promise<Product[]> {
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
    return results.map((r) => rowToProduct(r, opts.withCost));
  } catch {
    return seedProducts; // tables not created yet
  }
}

export async function getProductBySlug(slug: string) {
  return (await listProducts()).find((p) => p.slug === slug);
}

export async function getProductRow(id: string) {
  const db = await requireDB();
  await ensureSchema(db);
  const r = await db.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<Row>();
  return r ? rowToProduct(r, true) : null;
}

export async function saveProduct(p: Product & { sort?: number }) {
  const db = await requireDB();
  await ensureSchema(db);
  await db
    .prepare(
      `INSERT INTO products (id, slug, name, category, price, compare_at, badge, is_new, is_best_seller, images, colors, sizes, short, description, specs, rating, stock, active, sort, cost)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, COALESCE(?19, (SELECT COALESCE(MAX(sort), 0) + 1 FROM products)), ?20)
       ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, name = excluded.name, category = excluded.category, price = excluded.price,
         compare_at = excluded.compare_at, badge = excluded.badge, is_new = excluded.is_new, is_best_seller = excluded.is_best_seller,
         images = excluded.images, colors = excluded.colors, sizes = excluded.sizes, short = excluded.short, description = excluded.description,
         specs = excluded.specs, rating = excluded.rating, stock = excluded.stock, active = excluded.active, cost = excluded.cost, updated_at = datetime('now')`
    )
    .bind(
      p.id, p.slug, p.name, p.category, p.price, p.compareAt ?? null, p.badge ?? null, p.isNew ? 1 : 0, p.isBestSeller ? 1 : 0,
      JSON.stringify(p.images), JSON.stringify(p.colors), p.sizes ? JSON.stringify(p.sizes) : null, p.short, p.description,
      JSON.stringify(p.specs), p.rating, p.stock ?? 0, p.active === false ? 0 : 1, p.sort ?? null, p.cost ?? null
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

/* ---------------- site design (admin → Web Design) ---------------- */

export async function getDesign(): Promise<Design> {
  const db = await getDB();
  if (!db) return DEFAULT_DESIGN;
  try {
    const r = await db.prepare("SELECT value FROM settings WHERE key = 'design'").first<{ value: string }>();
    return cleanDesign(parse(r?.value, {}));
  } catch {
    return DEFAULT_DESIGN; // settings table not created yet
  }
}

export async function saveDesign(d: Design) {
  const db = await requireDB();
  await ensureSchema(db);
  await db.prepare("INSERT INTO settings (key, value) VALUES ('design', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')").bind(JSON.stringify(cleanDesign(d))).run();
}

/* ---------------- uploaded photos (kept in D1 as base64, served from /media/<id>) ---------------- */

export async function saveMedia(id: string, mime: string, bytes: ArrayBuffer) {
  const db = await requireDB();
  await ensureSchema(db);
  await db.prepare("INSERT INTO media (id, mime, data, size) VALUES (?, ?, ?, ?)").bind(id, mime, Buffer.from(bytes).toString("base64"), bytes.byteLength).run();
}

export async function getMedia(id: string): Promise<{ mime: string; bytes: Uint8Array } | null> {
  const db = await getDB();
  if (!db) return null;
  try {
    const r = await db.prepare("SELECT mime, data FROM media WHERE id = ?").bind(id).first<{ mime: string; data: string }>();
    return r ? { mime: r.mime, bytes: new Uint8Array(Buffer.from(r.data, "base64")) } : null;
  } catch {
    return null;
  }
}
