"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, Check } from "lucide-react";
import type { Product } from "@/lib/types";
import { useShop } from "@/lib/store";
import { useHydrated } from "@/hooks/useHydrated";
import { bagFx } from "@/components/maison/engine";
import { cn } from "@/lib/utils";

export function QtyStepper({ value, onChange, min = 1, max = 10, small }: { value: number; onChange: (n: number) => void; min?: number; max?: number; small?: boolean }) {
  return (
    <div className={cn("inline-flex items-center border border-white/15", small ? "h-9" : "h-12")}>
      <button type="button" aria-label="Decrease quantity" className={cn("flex h-full items-center justify-center text-white/70 hover:text-gold disabled:opacity-30", small ? "w-8" : "w-11")} onClick={() => onChange(value - 1)} disabled={value <= min}>
        <Minus size={14} />
      </button>
      <span className={cn("text-center text-sm tabular-nums", small ? "w-7" : "w-10")} aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" className={cn("flex h-full items-center justify-center text-white/70 hover:text-gold disabled:opacity-30", small ? "w-8" : "w-11")} onClick={() => onChange(value + 1)} disabled={value >= max}>
        <Plus size={14} />
      </button>
    </div>
  );
}

/** The first colour that is in stock (colours without a count are always available). */
export const firstColor = (p: Product) => (p.colors.find((c) => c.stock == null || c.stock > 0) ?? p.colors[0])?.name;

export default function PurchasePanel({ product, onAdded, photo, buyNow, onColor }: { product: Product; onAdded?: () => void; photo?: () => HTMLImageElement | null; buyNow?: boolean; onColor?: (name: string) => void }) {
  const { addToCart, toggleWishlist, wishlist, toast } = useShop();
  const router = useRouter();
  const hydrated = useHydrated();
  const [color, setColorState] = useState(firstColor(product));
  const setColor = (n: string) => { setColorState(n); onColor?.(n); };
  const picked = product.colors.find((c) => c.name === color);
  const left = picked?.stock ?? product.stock;
  const out = left !== undefined && left <= 0;
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const wished = hydrated && wishlist.includes(product.id);
  const needsSize = !!product.sizes?.length;
  const sizeLabel = product.category === "shirts" ? "Size" : product.category === "pants" ? "Waist (in)" : "Belt size (in)";

  const add = (mode: "add" | "buy") => {
    if (needsSize && !size) {
      setError(`Please select a ${sizeLabel.toLowerCase()}.`);
      return;
    }
    setError("");
    bagFx(photo?.() ?? null, mode, (fast: boolean) => {
      addToCart({ productId: product.id, size, color, qty: Math.min(qty, Math.max(1, left ?? qty)) }, { silent: true });
      if (mode === "buy") { setTimeout(() => router.push("/checkout"), fast ? 0 : 500); return; }
      toast(`Added to bag${size ? ` · Size ${size}` : ""}`);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
      onAdded?.();
    }, product.id);
  };

  return (
    <div className="space-y-7">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-[11px] font-semibold uppercase tracking-wide2 text-muted">
            Colour — <span className="text-white">{color}</span>
            {picked?.stock != null && <span className={cn("ml-2 normal-case tracking-normal", picked.stock <= 0 ? "text-[#c0271f]" : picked.stock <= 5 ? "text-[#8a5a00]" : "text-[#0f7a46]")}>{picked.stock <= 0 ? "Sold out" : picked.stock <= 5 ? `Only ${picked.stock} left` : "In stock"}</span>}
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-pressed={color === c.name}
                aria-label={c.stock === 0 ? `${c.name} (sold out)` : c.name}
                title={c.stock === 0 ? `${c.name} — sold out` : c.name}
                className={cn("relative h-9 w-9 rounded-full border p-[3px] transition-all", color === c.name ? "border-gold" : "border-white/15 hover:border-white/40", c.stock === 0 && "opacity-45")}
              >
                <span className="block h-full w-full rounded-full ring-1 ring-inset ring-white/10" style={{ background: c.hex }} />
                {c.stock === 0 && <span className="absolute left-1/2 top-1/2 h-px w-[120%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-current" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {needsSize && (
        <fieldset>
          <div className="mb-3 flex items-center justify-between">
            <legend className="text-[11px] font-semibold uppercase tracking-wide2 text-muted">{sizeLabel}</legend>
            <a href="/help/faq#sizing" className="text-[11px] uppercase tracking-wide2 text-white/60 underline-offset-4 hover:text-gold hover:underline">Size guide</a>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes!.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setSize(s); setError(""); }}
                aria-pressed={size === s}
                className={cn("h-11 min-w-[52px] border px-3 text-sm transition-colors", size === s ? "border-gold bg-gold text-on-gold" : "border-white/15 text-white/85 hover:border-gold")}
              >
                {s}
              </button>
            ))}
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-[#B4533A]">{error}</p>}
        </fieldset>
      )}

      <div className="flex flex-wrap items-stretch gap-3">
        <QtyStepper value={Math.min(qty, Math.max(1, left ?? 10))} onChange={setQty} max={Math.max(1, Math.min(10, left ?? 10))} />
        <button type="button" onClick={() => add("add")} disabled={out} className={cn(buyNow ? "btn-ghost !border-white" : "btn-gold", "h-12 flex-1 whitespace-nowrap py-0")}>
          {added ? (<><Check size={16} /> Added</>) : out ? "Out of stock" : "Add to bag"}
        </button>
        {buyNow && <button type="button" onClick={() => add("buy")} disabled={out} className="btn-gold h-12 flex-1 whitespace-nowrap py-0">Buy now</button>}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={cn("flex h-12 w-12 items-center justify-center border transition-colors", wished ? "border-gold text-gold" : "border-white/15 text-white/80 hover:border-gold hover:text-gold")}
        >
          <Heart size={18} strokeWidth={1.5} className={wished ? "fill-gold" : ""} />
        </button>
      </div>
    </div>
  );
}
