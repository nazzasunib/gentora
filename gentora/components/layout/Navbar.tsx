"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, Truck, User, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { cartTotals, useShop } from "@/lib/store";
import { useHydrated } from "@/hooks/useHydrated";
import { cn, formatBDT, SITE } from "@/lib/utils";

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Shirts", href: "/shop?category=shirts" },
  { label: "Pants", href: "/shop?category=pants" },
  { label: "Accessories", href: "/shop?group=accessories" },
  { label: "About", href: "/about" },
];

function NavLinks({ onNavigate, mobile }: { onNavigate?: () => void; mobile?: boolean }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const isActive = (href: string) => {
    const [path, q] = href.split("?");
    if (path !== pathname) return false;
    if (!q) return pathname !== "/shop" || (!params.get("category") && !params.get("group"));
    const [k, v] = q.split("=");
    return params.get(k) === v;
  };
  return (
    <>
      {NAV.map((n, i) =>
        mobile ? (
          <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <Link href={n.href} onClick={onNavigate} className={cn("block py-2 font-display text-4xl", isActive(n.href) ? "italic" : "")}>
              {n.label}
            </Link>
          </motion.li>
        ) : (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={cn("link-underline text-[14px] font-medium transition-opacity hover:opacity-60", isActive(n.href) ? "after:scale-x-100" : "")}
            >
              {n.label}
            </Link>
          </li>
        )
      )}
    </>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const hydrated = useHydrated();
  const { cart, wishlist, setCartOpen, setSearchOpen, cartPulse } = useShop();
  const count = hydrated ? cartTotals(cart).count : 0;
  const wishCount = hydrated ? wishlist.length : 0;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 300 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);


  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-on-gold">
        Skip to content
      </a>
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-luxe", hidden && !menuOpen ? "-translate-y-[36px]" : "translate-y-0")}>
        <div className="dark-zone flex h-9 items-center justify-center gap-2 bg-[#161514] px-4 text-center text-[12px] font-medium sm:text-[13px]">
          <Truck size={14} strokeWidth={1.8} aria-hidden /> Free delivery over {formatBDT(SITE.freeShippingThreshold)} · Cash on Delivery nationwide
        </div>
        <nav className="container-site grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-line bg-ink/[0.94] backdrop-blur-xl" aria-label="Main">
          <div className="flex items-center gap-3">
            <button className="-ml-2 p-2 lg:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
              {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
            </button>
            <ul className="hidden items-center gap-6 xl:gap-8 lg:flex">
              <Suspense fallback={null}>
                <NavLinks />
              </Suspense>
            </ul>
          </div>

          <Logo />

          <div className="flex items-center justify-end gap-0.5 sm:gap-1.5">
            <button type="button" onClick={() => setSearchOpen(true)} className="mr-2 hidden h-10 w-56 items-center justify-between border border-line bg-[#fff]/60 pl-4 text-[13px] text-muted transition-colors hover:border-deep xl:flex" aria-label="Search products">
              Search products
              <span className="flex h-full w-10 items-center justify-center bg-deep text-cream"><Search size={16} strokeWidth={1.8} /></span>
            </button>
            <IconBtn label="Search" onClick={() => setSearchOpen(true)} className="xl:hidden">
              <Search size={19} strokeWidth={1.5} />
            </IconBtn>
            <IconBtn label="Account" href="/account" className="hidden sm:inline-flex">
              <User size={19} strokeWidth={1.5} />
            </IconBtn>
            <IconBtn label={`Wishlist, ${wishCount} items`} href="/wishlist" badge={wishCount}>
              <Heart size={19} strokeWidth={1.5} />
            </IconBtn>
            <IconBtn label={`Cart, ${count} items`} onClick={() => setCartOpen(true)} badge={count} pulseKey={cartPulse}>
              <ShoppingBag size={19} strokeWidth={1.5} />
            </IconBtn>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col bg-ink pt-[112px] lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="container-site flex flex-col gap-1">
              <Suspense fallback={null}>
                <NavLinks mobile onNavigate={() => setMenuOpen(false)} />
              </Suspense>
            </ul>
            <div className="container-site mt-auto flex items-center justify-between border-t border-line py-8 text-[11px] uppercase tracking-wide2 text-muted">
              <Link href="/account" onClick={() => setMenuOpen(false)} className="hover:text-gold">Account</Link>
              <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="hover:text-gold">Wishlist</Link>
              <Link href="/help/contact" onClick={() => setMenuOpen(false)} className="hover:text-gold">Contact</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  href,
  badge,
  className,
  pulseKey,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  href?: string;
  badge?: number;
  className?: string;
  pulseKey?: number;
}) {
  const inner = (
    <>
      {children}
      <AnimatePresence>
        {!!badge && (
          <motion.span
            key={pulseKey ?? badge}
            initial={{ scale: 0.4 }}
            animate={{ scale: [1.5, 1] }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-on-gold"
          >
            {badge}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
  const cls = cn("relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-white transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold", className);
  return href ? (
    <Link href={href} aria-label={label} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" aria-label={label} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
