"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Reveal, { RevealText } from "@/components/ui/Reveal";
import { IMG } from "@/data/images";

export default function Offers() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1]);

  return (
    <section ref={ref} className="dark-zone relative flex min-h-[78vh] items-center overflow-hidden bg-ink py-28" aria-label="Special collection">
      <motion.div style={{ y, scale }} className="absolute inset-[-12%_0]">
        <SmartImage src={IMG.offers} fallbackSrc={IMG.meeting} alt="Sharply dressed man in a modern city setting" fill sizes="100vw" className="object-cover" fallbackLabel="Upgrade your professional style" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/10" />
      <div className="container-site relative z-10">
        <div className="max-w-2xl">
          <Reveal y={12}><p className="eyebrow mb-5 text-white/70">Special collection · up to 15% off</p></Reveal>
          <h2 className="h-display text-5xl leading-[0.98] sm:text-6xl lg:text-[88px]">
            <RevealText text="Upgrade your" /><br /><RevealText text="professional style," delay={0.1} /><br /><RevealText text="for less." className="italic" delay={0.2} />
          </h2>
          <Reveal delay={0.3}><p className="mt-8 max-w-md text-lg text-white/75">Discover selected essentials for a sharper everyday look.</p></Reveal>
          <Reveal delay={0.4}>
            <Link href="/shop?filter=sale" className="btn-gold group mt-10">Shop the offers <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
