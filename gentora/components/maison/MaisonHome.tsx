"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { bagFx, startHome, warmCut } from "./engine";
import { syncWish, useBagAdd } from "./useBagAdd";
import { officeLook } from "@/data/products";
import { getProductById } from "@/lib/catalog";
import { useShop } from "@/lib/store";

/** Home page: server-built HTML (html.ts) brought to life by the animation engine (engine.ts). */
export default function MaisonHome({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const quickAdd = useBagAdd();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (root.dataset.ran) root.innerHTML = html; // the engine moved cards around: start from clean markup
    root.dataset.ran = "1";
    const stop = startHome(root, { syncWish });
    const off = useShop.subscribe((s, p) => { if (s.wishlist !== p.wishlist) syncWish(root); });
    return () => { stop(); off(); };
  }, [html]);

  const photo = (el: Element) => {
    const look = el.closest<HTMLElement>(".m-det");
    const img = look ? ref.current?.querySelector<HTMLImageElement>(`.m-img[data-i="${look.dataset.i}"] > img`) : el.closest(".mc, [data-dotli]")?.querySelector<HTMLImageElement>(".mc-im img, img");
    return img && img.getBoundingClientRect().width > 20 ? img : null;
  };

  const onClick = (e: React.MouseEvent) => {
    const t = e.target as Element;
    const wish = t.closest<HTMLElement>("[data-wish]");
    if (wish) { e.preventDefault(); useShop.getState().toggleWishlist(wish.dataset.wish!); return; }
    const all = t.closest("[data-addall]");
    if (all) {
      e.preventDefault();
      const items = officeLook.items.filter((i) => getProductById(i.productId)).map(({ productId, size, color }) => ({ productId, size, color }));
      bagFx(ref.current?.querySelector(".m-stlim img"), "add", () => {
        const s = useShop.getState();
        items.forEach((i) => s.addToCart(i, { silent: true }));
        s.toast("Full look added to bag");
      }, "office-look");
      return;
    }
    const add = t.closest<HTMLElement>("[data-add]");
    if (add) { e.preventDefault(); quickAdd(add.dataset.add!, photo(add)); return; }
    const a = t.closest<HTMLAnchorElement>("a[href^='/']");
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) { e.preventDefault(); router.push(a.getAttribute("href")!); }
  };
  const onOver = (e: React.PointerEvent) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-add]");
    if (b) warmCut(b.dataset.add, photo(b)?.src);
  };

  return <div ref={ref} className="maison" onClick={onClick} onPointerOver={onOver} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
