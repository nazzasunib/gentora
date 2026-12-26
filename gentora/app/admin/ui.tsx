"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { loginAction, saveProductAction, setupAction, type FormState } from "./actions";
import type { Product } from "@/lib/types";
import { categories } from "@/data/products";
import { cn } from "@/lib/utils";
import { ColourVariants, PhotoField } from "./ProductMedia";

export const field = "w-full border border-line bg-[#fff] px-3.5 py-2.5 text-[14px] text-deep outline-none transition-colors placeholder:text-deep/35 focus:border-deep";
export const label = "mb-1.5 block text-[12px] font-medium text-muted";

export function Submit({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn("btn-gold", className)}>
      {pending && <Loader2 size={15} className="animate-spin" />} {children}
    </button>
  );
}

function Alert({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return <p role="alert" className={cn("mb-5 border px-4 py-3 text-[13px]", state.error ? "border-[#B4533A]/40 bg-[#B4533A]/10 text-[#8c3b27]" : "border-[#3c7a4a]/40 bg-[#3c7a4a]/10 text-[#2c5c37]")}>{state.error ?? state.ok}</p>;
}

export function LoginForm() {
  const [state, action] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <div><label htmlFor="email" className={label}>Email</label><input id="email" name="email" type="email" autoComplete="username" required className={field} /></div>
      <div><label htmlFor="password" className={label}>Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className={field} /></div>
      <Submit className="w-full">Sign in</Submit>
    </form>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(setupAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <div><label htmlFor="name" className={label}>Your name</label><input id="name" name="name" autoComplete="name" className={field} /></div>
      <div><label htmlFor="email" className={label}>Email</label><input id="email" name="email" type="email" autoComplete="username" required className={field} /></div>
      <div><label htmlFor="password" className={label}>Password (10+ characters)</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className={field} /></div>
      <div><label htmlFor="confirm" className={label}>Confirm password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required className={field} /></div>
      <Submit className="w-full">Create admin account</Submit>
    </form>
  );
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, action] = useActionState(saveProductAction, undefined);
  const [colorTotal, setColorTotal] = useState<number | null>(() => {
    const c = (product?.colors ?? []).filter((x) => x.stock != null);
    return c.length ? c.reduce((n, x) => n + (x.stock ?? 0), 0) : null;
  });
  const [price, setPrice] = useState(product?.price ? String(product.price) : "");
  const [cost, setCost] = useState(product?.cost != null ? String(product.cost) : "");
  const p = product;
  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div className="space-y-6">
        <Alert state={state} />
        <section className="space-y-4 border border-line bg-[#fff]/70 p-5">
          <h2 className="text-[15px] font-semibold">Basics</h2>
          <div><label htmlFor="name" className={label}>Product name *</label><input id="name" name="name" defaultValue={p?.name} required className={field} /></div>
          <div><label htmlFor="slug" className={label}>URL slug (leave empty to generate from the name)</label><input id="slug" name="slug" defaultValue={p?.slug} placeholder="signature-white-formal-shirt" className={field} /></div>
          <div><label htmlFor="short" className={label}>Short line</label><input id="short" name="short" defaultValue={p?.short} className={field} /></div>
          <div><label htmlFor="description" className={label}>Description</label><textarea id="description" name="description" rows={5} defaultValue={p?.description} className={field} /></div>
        </section>

        <section className="space-y-3 border border-line bg-[#fff]/70 p-5">
          <h2 className="text-[15px] font-semibold">Photos *</h2>
          <p className="text-[12px] text-muted">Upload the product photos. The first one is the main photo; hover a photo to move or remove it.</p>
          <PhotoField initial={p?.images ?? []} />
        </section>

        <section className="space-y-3 border border-line bg-[#fff]/70 p-5">
          <h2 className="text-[15px] font-semibold">Colours &amp; stock per colour</h2>
          <p className="text-[12px] text-muted">The same product in different colours. Each colour can have its own photos and its own stock; customers see the photos of the colour they pick.</p>
          <ColourVariants initial={p?.colors ?? []} onTotal={setColorTotal} />
        </section>

        <section className="grid gap-4 border border-line bg-[#fff]/70 p-5 sm:grid-cols-2">
          <h2 className="text-[15px] font-semibold sm:col-span-2">Variants & details</h2>
          <div><label htmlFor="sizes" className={label}>Sizes (comma separated)</label><input id="sizes" name="sizes" defaultValue={p?.sizes?.join(", ")} placeholder="S, M, L, XL" className={field} /></div>
          <div className="sm:col-span-2"><label htmlFor="specs" className={label}>Specifications (one per line: Label: Value)</label><textarea id="specs" name="specs" rows={4} defaultValue={p?.specs.map((s) => `${s.label}: ${s.value}`).join("\n")} placeholder={"Fabric: 100% cotton poplin\nFit: Slim"} className={field} /></div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="space-y-4 border border-line bg-[#fff]/70 p-5">
          <h2 className="text-[15px] font-semibold">Price & stock</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="price" className={label}>Selling price (৳) *</label><input id="price" name="price" type="number" min={1} step={1} value={price} onChange={(e) => setPrice(e.target.value)} required className={field} /></div>
            <div><label htmlFor="compareAt" className={label}>Compare at (৳)</label><input id="compareAt" name="compareAt" type="number" min={1} step={1} defaultValue={p?.compareAt} className={field} /></div>
          </div>
          <div><label htmlFor="cost" className={label}>Buying price (৳) · only you see this</label><input id="cost" name="cost" type="number" min={0} step={1} value={cost} onChange={(e) => setCost(e.target.value)} placeholder="What you paid per piece" className={field} /></div>
          <ProfitHint price={Number(price)} cost={cost === "" ? NaN : Number(cost)} />
          {colorTotal == null
            ? <div><label htmlFor="stock" className={label}>Stock</label><input id="stock" name="stock" type="number" min={0} step={1} defaultValue={p?.stock ?? 20} className={field} /></div>
            : <div><p className={label}>Stock</p><input type="hidden" name="stock" value={colorTotal} /><p className="border border-line bg-[#fff] px-3.5 py-2.5 text-[14px]"><b className="tabular-nums">{colorTotal}</b> <span className="text-muted">pieces in total, counted from the colours</span></p></div>}
        </section>
        <section className="space-y-4 border border-line bg-[#fff]/70 p-5">
          <h2 className="text-[15px] font-semibold">Organise</h2>
          <div><label htmlFor="category" className={label}>Category *</label>
            <select id="category" name="category" defaultValue={p?.category ?? ""} required className={field}>
              <option value="" disabled>Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div><label htmlFor="badge" className={label}>Badge</label>
            <select id="badge" name="badge" defaultValue={p?.badge ?? ""} className={field}>
              <option value="">None</option><option>New Arrival</option><option>Best Seller</option><option>Sale</option>
            </select>
          </div>
          {[["active", "Visible in the store", p ? p.active !== false : true], ["isNew", "Show in New arrivals", !!p?.isNew], ["isBestSeller", "Show in Best sellers", !!p?.isBestSeller]].map(([n, t, d]) => (
            <label key={String(n)} className="flex items-center gap-2.5 text-[14px]"><input type="checkbox" name={String(n)} defaultChecked={Boolean(d)} className="h-4 w-4 accent-[#161514]" /> {String(t)}</label>
          ))}
        </section>
        <div className="flex gap-3">
          <Submit className="flex-1">{p ? "Save changes" : "Create product"}</Submit>
          <Link href="/admin/products" className="btn-ghost">Cancel</Link>
        </div>
      </aside>
    </form>
  );
}

function ProfitHint({ price, cost }: { price: number; cost: number }) {
  if (!(price > 0) || !Number.isFinite(cost)) return <p className="text-[12px] text-muted">Add the buying price to see the profit on each sale.</p>;
  const gain = price - cost, pct = Math.round((gain / price) * 100);
  return (
    <p className={cn("rounded px-3 py-2 text-[13px] font-medium", gain >= 0 ? "bg-[#d8ecd9] text-[#2c5c37]" : "bg-[#eedad5] text-[#8c3b27]")}>
      {gain >= 0 ? "Profit" : "Loss"} per piece: ৳{Math.abs(gain).toLocaleString("en-IN")} ({pct}% of the price)
    </p>
  );
}

export function DeleteButton({ action, id, label: text = "Delete" }: { action: (f: FormData) => Promise<void>; id: string; label?: string }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <form action={action} className="inline-flex gap-2">
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-[13px] font-medium text-[#B4533A] hover:underline">Confirm {text.toLowerCase()}</button>
      <button type="button" onClick={() => setArmed(false)} className="text-[13px] text-muted hover:underline">Keep</button>
    </form>
  ) : (
    <button type="button" onClick={() => setArmed(true)} className="text-[13px] text-muted hover:text-[#B4533A]">{text}</button>
  );
}
