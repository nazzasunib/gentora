"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

/** Product rail: moves by whole cards, and on by itself when nobody touches it for 3 seconds. */
export default function Rail({ products, label }: { products: Product[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = useRef<(d: number) => void>(() => {});
  const [end, setEnd] = useState({ l: true, r: false });
  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    let tm: ReturnType<typeof setTimeout>;
    const step = () => (ul.children.length > 1 ? (ul.children[1] as HTMLElement).offsetLeft - (ul.children[0] as HTMLElement).offsetLeft : ul.clientWidth);
    const atEnd = () => ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4;
    const upd = () => setEnd({ l: ul.scrollLeft <= 4, r: atEnd() });
    const go = (d: number) => { const st = step(), page = Math.max(st, Math.floor((ul.clientWidth + 2) / st) * st); ul.scrollTo({ left: Math.round((ul.scrollLeft + d * page) / st) * st, behavior: "smooth" }); };
    const later = () => {
      clearTimeout(tm);
      tm = setTimeout(() => {
        if (!document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { if (atEnd()) ul.scrollTo({ left: 0, behavior: "smooth" }); else go(1); }
        later();
      }, 3000);
    };
    move.current = (d) => { go(d); later(); };
    const ro = new ResizeObserver(upd);
    ro.observe(ul);
    ul.addEventListener("scroll", upd, { passive: true });
    ul.addEventListener("pointerdown", later, { passive: true });
    later();
    return () => { clearTimeout(tm); ro.disconnect(); ul.removeEventListener("scroll", upd); ul.removeEventListener("pointerdown", later); };
  }, []);
  return (
    <div className="rail">
      <button type="button" className="rarr l" aria-label="Scroll left" disabled={end.l} onClick={() => move.current(-1)}><ChevronLeft size={18} /></button>
      <ul ref={ref} aria-label={label}>{products.map((p, i) => <li key={p.id}><ProductCard product={p} index={i} /></li>)}</ul>
      <button type="button" className="rarr r" aria-label="Scroll right" disabled={end.r} onClick={() => move.current(1)}><ChevronRight size={18} /></button>
    </div>
  );
}
