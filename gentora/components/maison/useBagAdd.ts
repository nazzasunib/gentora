"use client";

import { useCallback } from "react";
import { bagFx } from "./engine";
import { getProductById } from "@/lib/catalog";
import { useShop } from "@/lib/store";

/** Marks the hearts of saved products inside server-built markup. */
export function syncWish(root: ParentNode) {
  const saved = useShop.getState().wishlist;
  root.querySelectorAll<HTMLElement>("[data-wish]").forEach((el) => {
    const on = saved.includes(el.dataset.wish!);
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", String(on));
  });
}

/** Quick add from a card: products with sizes open the size picker, the rest go into the bag with the animation. */
export function useBagAdd() {
  return useCallback((id: string, photo: HTMLImageElement | null) => {
    const p = getProductById(id);
    const s = useShop.getState();
    if (!p) return;
    if (p.sizes?.length) { s.setQuickView(id); return; }
    bagFx(photo, "add", () => {
      s.addToCart({ productId: id, color: (p.colors.find((c) => c.stock == null || c.stock > 0) ?? p.colors[0])?.name }, { silent: true });
      s.toast("Added to bag");
    }, id);
  }, []);
}
