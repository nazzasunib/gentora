"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SmartImage from "@/components/ui/SmartImage";
import Price from "@/components/ui/Price";
import { allProducts } from "@/lib/catalog";
import { discountPct } from "@/lib/utils";

/** "Today's deals" — sale pieces hanging from a brass rail, swaying gently on hover. */
export default function Deals() {
  const deals = allProducts().filter((p) => p.compareAt && p.compareAt > p.price).slice(0, 4);
  if (!deals.length) return null;
  return (
    <section className="dark-zone overflow-hidden bg-[#161514] py-20 lg:py-28" aria-labelledby="deals-title">
      <div className="container-site text-center">
        <p className="eyebrow">Limited-time prices</p>
        <h2 id="deals-title" className="h-display mt-3 text-[56px] sm:text-[80px] lg:text-[104px]">Today&apos;s deals</h2>
      </div>
      <div className="relative mx-auto mt-12 max-w-[1240px] px-4">
        {/* the rail */}
        <div aria-hidden className="mx-auto h-[7px] rounded-full bg-gradient-to-b from-[#d9d4cb] via-[#9d978d] to-[#5e5a54] shadow-[0_6px_14px_rgba(0,0,0,0.5)]" />
        <ul className="no-scrollbar -mt-px flex justify-start gap-5 overflow-x-auto px-2 pb-4 sm:justify-center">
          {deals.map((p, i) => (
            <motion.li key={p.id} className="w-[220px] shrink-0 origin-top sm:w-[240px]"
              initial={{ rotate: -6, opacity: 0 }} whileInView={{ rotate: 0, opacity: 1 }} viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 60, damping: 7, delay: i * 0.12 }}
              whileHover={{ rotate: [0, 2.5, -2, 1, 0], transition: { duration: 1.2 } }}>
              {/* hook */}
              <div aria-hidden className="mx-auto h-7 w-4 rounded-b-full border-2 border-t-0 border-[#c9a46a]" />
              <Link href={`/product/${p.slug}`} className="group block bg-[#fff] p-2 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#efe9df]">
                  <SmartImage src={p.images[0]} alt={p.name} fill sizes="240px" className="object-cover transition-transform duration-700 group-hover:scale-105" fallbackLabel={p.name} />
                  <span className="absolute left-2 top-2 bg-[#fff] px-1.5 py-0.5 text-[11px] font-medium text-[#161514]">−{discountPct(p.price, p.compareAt)}%</span>
                </div>
              </Link>
              <p className="mt-3 text-center text-[13px] font-medium">{p.name}</p>
              <div className="mt-1 flex justify-center"><Price price={p.price} compareAt={p.compareAt} size="sm" /></div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
