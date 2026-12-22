"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SmartImage from "@/components/ui/SmartImage";
import SectionHeading from "@/components/ui/SectionHeading";
import { categories } from "@/data/products";
import { allProducts } from "@/lib/catalog";

export default function Categories() {
  return (
    <section className="bg-ink py-20 lg:py-28" aria-labelledby="cat-title">
      <div className="container-site">
        <SectionHeading title="Shop by category" action={<Link href="/shop" className="link-arrow">View all <span aria-hidden>→</span></Link>} />
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5 lg:gap-5">
          {categories.map((c, i) => {
            const count = allProducts().filter((p) => p.category === c.id).length;
            return (
              <motion.div key={c.id} className="w-[62vw] shrink-0 snap-start sm:w-auto"
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                <Link href={`/shop?category=${c.id}`} className="group block" aria-label={`${c.name} — ${count} products`}>
                  <div className="relative aspect-[3/4] overflow-hidden bg-surface">
                    <SmartImage src={c.image} alt={c.name} fill sizes="(max-width:640px) 62vw, (max-width:1024px) 33vw, 20vw" className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-[1.05]" fallbackLabel={c.name} />
                  </div>
                  <h3 className="mt-4 text-[20px] font-normal leading-tight">{c.name}</h3>
                  <p className="mt-1 text-[12px] text-muted">{count} products</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
