"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/cart/CartDrawer";
import SearchOverlay from "@/components/layout/SearchOverlay";
import QuickView from "@/components/products/QuickView";
import Toasts from "@/components/layout/Toasts";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Loader from "@/components/layout/Loader";

/** Storefront chrome (header, cart, search …). The admin area renders without it. */
export default function SiteChrome({ footer, children }: { footer: React.ReactNode; children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/admin")) return <>{children}</>;
  return (
    <>
      <Loader />
      <SmoothScroll />
      <Navbar />
      <main id="main">{children}</main>
      {footer}
      <CartDrawer />
      <QuickView />
      <SearchOverlay />
      <Toasts />
    </>
  );
}
