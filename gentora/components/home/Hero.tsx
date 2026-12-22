"use client";

/**
 * Vesture’s hero — a scroll-driven lookbook.
 * The section pins while the visitor scrolls through five looks; each look shows the model
 * in the centre and the pieces he is wearing on the right ("In this look").
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Heart, Plus } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { getProduct } from "@/data/products";
import { useShop } from "@/lib/store";
import { useHydrated } from "@/hooks/useHydrated";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, formatBDT } from "@/lib/utils";
import type { Product } from "@/lib/types";

const u = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const LOOKS = [
  { name: "The Boardroom", image: u("photo-1617137968427-85924c800a22"), pos: "50% 30%", items: ["executive-navy-shirt", "navy-pleated-trouser", "heritage-tan-belt"] },
  { name: "Monochrome", image: u("photo-1618886614638-80e3c103d31a"), pos: "50% 30%", items: ["midnight-black-dress-shirt", "charcoal-wool-blend-trouser", "noir-chronograph"] },
  { name: "Smart casual", image: u("photo-1622450180332-3da1126f10a4"), pos: "50% 30%", items: ["oxford-light-blue-shirt", "stone-chino-trouser", "premium-leather-belt"] },
  { name: "Shirt & trouser", image: u("photo-1624835567150-0c530a20d8cc"), pos: "50% 25%", items: ["oxford-light-blue-shirt", "navy-pleated-trouser", "heritage-steel-watch"] },
  { name: "The commute", image: u("photo-1623880840102-7df0a9f3545b"), pos: "50% 25%", items: ["executive-navy-shirt", "heritage-briefcase", "classic-gold-dress-watch"] },
].map((l) => ({ ...l, products: l.items.map((s) => getProduct(s)).filter(Boolean) as Product[] }));

const ease = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

export default function Hero() {
  const reduced = usePrefersReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(0);
  const pinned = !reduced;

  useEffect(() => {
    if (!pinned || !track.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const n = Math.min(LOOKS.length - 1, Math.floor(self.progress * LOOKS.length));
        setI((c) => { if (c !== n) setPrev(c); return n; });
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => st.kill();
  }, [pinned]);

  const go = (n: number) => {
    const k = (n + LOOKS.length) % LOOKS.length;
    if (!pinned || !track.current) { setPrev(i); setI(k); return; }
    const t = track.current;
    const top = t.getBoundingClientRect().top + window.scrollY;
    const y = top + (t.offsetHeight - window.innerHeight) * ((k + 0.5) / LOOKS.length);
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (l) l.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const look = LOOKS[i];

  return (
    <section className="relative bg-ink" aria-label="Vesture’s lookbook">
      <div ref={track} className={cn("relative", pinned && "h-[420vh]")}>
        <div className={cn("overflow-hidden", pinned ? "sticky top-0 h-[100svh]" : "")}>
          <div className="container-site grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-5 pb-6 pt-[112px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.25fr)_minmax(0,0.9fr)] lg:grid-rows-1 lg:gap-10 lg:pb-10 lg:pt-[128px]">
            {/* left: headline + look counter */}
            <div className="relative z-10 flex flex-col">
              <p className="text-[13px] text-muted">Shirts · Trousers · Belts · Watches</p>
              <h1 className="h-display mt-3 text-[40px] leading-[0.98] sm:text-[56px] lg:mt-4 lg:text-[clamp(52px,5vw,78px)]">
                {["Dress sharp.", "Lead with"].map((t, k) => (
                  <span key={t} className="block overflow-hidden pb-[0.05em]">
                    <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.2 + k * 0.1, ease }}>{t}</motion.span>
                  </span>
                ))}
                <span className="block overflow-hidden pb-[0.08em]">
                  <motion.em className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.4, ease }}>confidence.</motion.em>
                </span>
              </h1>
              <motion.p className="mt-5 hidden max-w-[22rem] text-[15px] leading-relaxed text-muted sm:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }}>
                Premium formal shirts, tailored trousers and refined accessories — delivered anywhere in Bangladesh. Pay with bKash, Nagad or cash on delivery.
              </motion.p>

              <div className="mt-auto hidden pt-8 lg:block">
                <p className="text-[13px] text-muted">Look</p>
                <div className="relative h-[84px] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p key={i} className="font-display text-[84px] leading-none" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.6, ease }}>{pad(i + 1)}</motion.p>
                  </AnimatePresence>
                </div>
                <p className="mt-2 text-[15px] font-medium">{look.name}</p>
                <Link href={`/product/${look.products[0]?.slug ?? ""}`} className="link-arrow mt-3">Shop the look</Link>
              </div>
            </div>

            {/* centre: the model, with the previous look as a soft ghost behind */}
            <div className="relative min-h-[240px]">
              <AnimatePresence initial={false}>
                <motion.div key={`ghost-${prev}-${i}`} aria-hidden className="absolute inset-y-[6%] -left-[18%] hidden w-[70%] overflow-hidden blur-[10px] lg:block"
                  initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
                  <SmartImage src={LOOKS[prev].image} alt="" fill sizes="30vw" className="object-cover" style={{ objectPosition: LOOKS[prev].pos }} fallbackLabel=" " />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 overflow-hidden bg-surface">
                <AnimatePresence initial={false}>
                  <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }}>
                    <SmartImage src={look.image} alt={`${look.name} — Vesture’s look ${pad(i + 1)}`} fill priority={i === 0} sizes="(max-width:1024px) 100vw, 40vw" className="object-cover" style={{ objectPosition: look.pos }} fallbackLabel={look.name} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className="absolute left-3 top-3 z-10 bg-[#fff] px-2 py-1 text-[11px] font-medium text-deep lg:hidden">Look {pad(i + 1)} · {look.name}</span>
            </div>

            {/* right: the pieces in this look */}
            <div className="relative z-10 flex flex-col">
              <p className="hidden border-b border-line pb-4 text-[15px] font-medium lg:block">In this look</p>
              <ul className="no-scrollbar flex gap-3 overflow-x-auto lg:block lg:divide-y lg:divide-line lg:overflow-visible">
                {look.products.map((p, k) => (
                  <motion.li key={`${i}-${p.id}`} className="shrink-0" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: k * 0.06 }}>
                    <LookItem p={p} />
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto hidden items-center gap-4 pt-6 lg:flex">
                <button type="button" onClick={() => go(i - 1)} aria-label="Previous look" className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition-colors hover:bg-deep hover:text-[#fff]"><ChevronLeft size={18} /></button>
                <p className="text-[14px] tabular-nums"><span className="font-semibold">{pad(i + 1)}</span> <span className="text-muted">/ {pad(LOOKS.length)}</span></p>
                <button type="button" onClick={() => go(i + 1)} aria-label="Next look" className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition-colors hover:bg-deep hover:text-[#fff]"><ChevronRight size={18} /></button>
              </div>
              <div className="mt-3 hidden h-[2px] w-24 bg-line lg:block"><span ref={bar} className="block h-full origin-left scale-x-0 bg-deep" style={pinned ? undefined : { transform: `scaleX(${(i + 1) / LOOKS.length})` }} /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LookItem({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, wishlist, setQuickView } = useShop();
  const hydrated = useHydrated();
  const wished = hydrated && wishlist.includes(p.id);
  return (
    <div className="flex w-[260px] gap-3 py-0 lg:w-auto lg:gap-4 lg:py-4">
      <Link href={`/product/${p.slug}`} className="relative h-[76px] w-[62px] shrink-0 overflow-hidden bg-surface lg:h-[104px] lg:w-[86px]">
        <SmartImage src={p.images[0]} alt={p.name} fill sizes="90px" className="object-cover" fallbackLabel=" " />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <Link href={`/product/${p.slug}`} className="text-[13px] font-medium leading-snug hover:opacity-60 lg:text-[14px]">{p.name}</Link>
        <p className="mt-1 text-[13px] text-muted">{formatBDT(p.price)}</p>
      </div>
      <div className="flex flex-col items-center justify-between py-1">
        <button type="button" onClick={() => toggleWishlist(p.id)} aria-pressed={wished} aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name}`} className="p-1 hover:opacity-60">
          <Heart size={16} strokeWidth={1.6} className={wished ? "fill-deep" : ""} />
        </button>
        <button type="button" onClick={() => (p.sizes?.length ? setQuickView(p.id) : addToCart({ productId: p.id, color: p.colors[0]?.name }))} aria-label={`Add ${p.name}`} className="p-1 hover:opacity-60">
          <Plus size={17} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
