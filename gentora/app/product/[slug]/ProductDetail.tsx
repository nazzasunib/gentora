"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Banknote, ChevronLeft, ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/lib/types";
import Price from "@/components/ui/Price";
import PurchasePanel, { firstColor } from "@/components/products/PurchasePanel";
import Rail from "@/components/products/Rail";
import { isStudio, sized } from "@/components/maison/html";
import { getCategory } from "@/data/products";
import { cn, discountPct, formatBDT, SITE } from "@/lib/utils";

export default function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const [img, setImg] = useState(0);
  const [colorPick, setColorPick] = useState(firstColor(product));
  const main = useRef<HTMLImageElement>(null);
  // the photos of the picked colour (when it has its own), otherwise the product photos
  const colour = product.colors.find((c) => c.name === colorPick);
  const photos = colour?.images?.length ? colour.images : product.images;
  const cat = getCategory(product.category)!;
  const off = discountPct(product.price, product.compareAt);
  const n = photos.length;
  const stock = colour?.stock ?? product.stock;
  const state = stock === undefined || stock > 5 ? ["#0f7a46", "In stock"] : stock > 0 ? ["#8a5a00", `Only ${stock} left`] : ["#c0271f", "Out of stock"];

  const step = useCallback((d: number) => {
    if (n < 2) return;
    setImg((i) => (i + d + n) % n);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      main.current?.animate([{ opacity: 0.25, transform: `translateX(${d * 24}px)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.3,1)" });
  }, [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      if ((e.target as Element).closest?.("input,textarea,select,[role=dialog]")) return;
      step(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <div className="maison pt-16">
      <div className="m-w">
        <nav aria-label="Breadcrumb" className="py-5 text-[13px] text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li className="flex items-center gap-1.5"><ChevronRight size={13} /><Link href={`/shop?category=${cat.id}`} className="hover:text-white">{cat.name}</Link></li>
            <li className="flex items-center gap-1.5"><ChevronRight size={13} /><span aria-current="page" className="font-medium text-white">{product.name}</span></li>
          </ol>
        </nav>
        <div className="pd">
          <div>
            <div className={cn("gal-m", isStudio(photos[0]) && "studio")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={main} id="mainImg" className="gm" src={sized(photos[Math.min(img, n - 1)], 1200)} alt={product.name} fetchPriority="high" />
              {n > 1 && <>
                <button type="button" className="gnav l" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
                <button type="button" className="gnav r" onClick={() => step(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
              </>}
            </div>
            {n > 1 && <div className="thumbs">{photos.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <button key={src + i} type="button" className={cn(i === img && "on")} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}><img src={sized(src, 200)} alt="" /></button>
            ))}</div>}
          </div>
          <div>
            <p className="m-k" style={{ marginBottom: 8 }}>{cat.name}</p>
            <h1 className="text-[34px] leading-[1.1] sm:text-[42px]">{product.name}</h1>
            <p className="mt-3 flex items-center gap-2 text-[14px] font-semibold" style={{ color: state[0] }}><i className="h-2 w-2 rounded-full bg-current" />{state[1]}</p>
            <div className="mt-4 border-y border-line py-4">
              <Price price={product.price} compareAt={product.compareAt} size="lg" />
              {off > 0 && <p className="mt-1 text-[14px] font-medium" style={{ color: "#0f7a46" }}>You save {formatBDT(product.compareAt! - product.price)} ({off}%)</p>}
            </div>
            <p className="mt-4 text-[15px] text-muted">{product.short}</p>
            <div className="mt-6"><PurchasePanel product={product} photo={() => main.current} buyNow onColor={(c) => { setColorPick(c); setImg(0); }} /></div>
            <div className="perks">
              <div><Truck size={20} strokeWidth={1.6} /><span><b>Free over {formatBDT(SITE.freeShippingThreshold)}</b><small>Otherwise {formatBDT(SITE.shippingFee)}. 2–5 working days.</small></span></div>
              <div><Banknote size={20} strokeWidth={1.6} /><span><b>Cash on Delivery</b><small>Pay when it arrives</small></span></div>
              <div><RotateCcw size={20} strokeWidth={1.6} /><span><b>7-day returns</b><small>Unworn items. <Link href="/help/returns" className="underline">Policy</Link></small></span></div>
              <div><ShieldCheck size={20} strokeWidth={1.6} /><span><b>Quality checked</b><small>Inspected before dispatch</small></span></div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-2 lg:gap-12">
          <section><h2 className="mb-4 text-[26px]">Description</h2><p className="whitespace-pre-line leading-[1.7] text-muted">{product.description || product.short}</p></section>
          {product.specs.length > 0 && <section><h2 className="mb-2 text-[26px]">Specifications</h2><dl className="divide-y divide-line">{product.specs.map((s) => <div key={s.label} className="grid grid-cols-[140px_1fr] gap-4 py-3 text-[14px]"><dt className="text-muted">{s.label}</dt><dd>{s.value}</dd></div>)}</dl></section>}
        </div>

        {related.length > 0 && <section className="m-sec"><div className="m-head"><h2>You may also like</h2><Link href={`/shop?category=${cat.id}`}>View all <ChevronRight size={15} /></Link></div><Rail products={related} label="Related products" /></section>}
      </div>
    </div>
  );
}
