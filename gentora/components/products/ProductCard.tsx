"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useShop } from "@/lib/store";
import { useHydrated } from "@/hooks/useHydrated";
import { useBagAdd } from "@/components/maison/useBagAdd";
import { warmCut } from "@/components/maison/engine";
import { isStudio, sized } from "@/components/maison/html";
import SmartImage from "@/components/ui/SmartImage";
import { cn, discountPct, formatBDT } from "@/lib/utils";
import { getCategory } from "@/data/products";

export default function ProductCard({ product, index = 0, priority = false }: { product: Product; index?: number; priority?: boolean }) {
  const { toggleWishlist, wishlist } = useShop();
  const wished = useHydrated() && wishlist.includes(product.id);
  const box = useRef<HTMLDivElement>(null);
  const quickAdd = useBagAdd();
  const off = discountPct(product.price, product.compareAt);
  const tag = off ? `-${off}%` : product.badge === "New Arrival" ? "New" : product.badge;
  const out = product.stock !== undefined && product.stock <= 0;
  return (
    <motion.article className="mc" initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: (index % 4) * 0.09, ease: [0.2, 0.8, 0.2, 1] }}>
      <div className="mc-im" ref={box}>
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <SmartImage className={isStudio(product.images[0]) ? "pc" : undefined} src={sized(product.images[0], 700)} alt="" fill priority={priority} sizes="(max-width: 640px) 50vw, 25vw" fallbackLabel={product.name} />
        </Link>
        {tag && <span className="mc-tag">{tag}</span>}
        <button type="button" className={cn("mc-w wish", wished && "on")} aria-pressed={wished} aria-label={`Save ${product.name}`} onClick={() => toggleWishlist(product.id)}><Heart size={16} fill={wished ? "currentColor" : "none"} /></button>
        {out ? <span className="absolute inset-x-3 bottom-3 bg-deep/85 py-2 text-center text-[12px] font-semibold text-cream">Out of stock</span> : (
          <button type="button" className="mc-q" onPointerEnter={() => warmCut(product.id, product.images[0])} onClick={() => quickAdd(product.id, box.current?.querySelector("img") ?? null)}>Quick add <ShoppingCart size={16} /></button>
        )}
      </div>
      <div className="mc-bd"><h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3><b>{formatBDT(product.price)}{off > 0 && <> <s>{formatBDT(product.compareAt!)}</s></>}</b></div>
      <p className="mc-c">{getCategory(product.category)?.name}</p>
    </motion.article>
  );
}
