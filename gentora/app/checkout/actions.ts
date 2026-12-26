"use server";

import { createOrder, getDB, listProducts } from "@/lib/db";
import { SITE } from "@/lib/utils";
import type { CartItem, OrderLine } from "@/lib/types";

type Customer = { name: string; email: string; phone: string; address: string; city: string; area: string; postcode: string; notes: string };
export type PlaceResult = { ok: true; id: string; total: number; items: OrderLine[] } | { ok: false; error: string };

const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);

/** Creates a cash-on-delivery order. Prices are always re-read from the database, never trusted from the browser. */
export async function placeOrder(input: { customer: Customer; items: CartItem[] }): Promise<PlaceResult> {
  if (!(await getDB())) return { ok: false, error: "Ordering is temporarily unavailable. Please try again shortly." };
  const c = input.customer;
  const customer = {
    name: clip(c.name, 80), email: clip(c.email, 120), phone: clip(c.phone, 20).replace(/[\s-]/g, ""),
    address: clip(c.address, 240), city: clip(c.city, 60), area: clip(c.area, 60), postcode: clip(c.postcode, 12), notes: clip(c.notes, 500),
  };
  if (customer.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email) || !/^(\+?88)?01[3-9]\d{8}$/.test(customer.phone) || customer.address.length < 6 || !customer.city || !customer.area)
    return { ok: false, error: "Please check your delivery details." };
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) return { ok: false, error: "Your cart is empty." };

  const products = new Map((await listProducts({ withCost: true })).map((p) => [p.id, p]));
  const items: OrderLine[] = [];
  for (const it of input.items) {
    const p = products.get(String(it.productId));
    const qty = Math.floor(Number(it.qty));
    if (!p || !(qty >= 1 && qty <= 20)) return { ok: false, error: "An item in your cart is no longer available. Please review your cart." };
    if (p.stock !== undefined && p.stock < qty) return { ok: false, error: `Only ${p.stock} left of “${p.name}”. Please lower the quantity.` };
    const col = it.color ? p.colors.find((c) => c.name === it.color) : undefined;
    if (col?.stock != null && col.stock < qty) return { ok: false, error: col.stock ? `Only ${col.stock} left of “${p.name}” in ${col.name}. Please lower the quantity.` : `“${p.name}” in ${col.name} is sold out. Please choose another colour.` };
    items.push({ productId: p.id, name: p.name, price: p.price, qty, size: it.size ? clip(it.size, 20) : undefined, color: it.color ? clip(it.color, 40) : undefined, image: p.images[0], cost: p.cost });
  }
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= SITE.freeShippingThreshold ? 0 : SITE.shippingFee;
  const total = subtotal + shipping;
  const id = `VS-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(Math.random() * 900 + 100)}`;
  await createOrder({ id, customer, payment: "cod", items, subtotal, shipping, total });
  // the buying price stays in the database: the customer only gets what they see on the receipt
  return { ok: true, id, total, items: items.map(({ cost: _cost, ...line }) => line) };
}
