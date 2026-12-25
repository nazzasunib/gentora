import type { Metadata, Viewport } from "next";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/bodoni-moda/400-italic.css";
import "@fontsource-variable/hanken-grotesk";
import "./globals.css";
import "./maison.css";
import Footer from "@/components/layout/Footer";
import SiteChrome from "@/components/layout/SiteChrome";
import CatalogProvider from "@/components/CatalogProvider";
import { getDesign, listProducts } from "@/lib/db";
import { isDark, themeCss } from "@/lib/design";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Vesture’s — Leather Bags & Formal Wear", template: "%s · Vesture’s" },
  description: SITE.description,
  keywords: ["office bags", "briefcase", "laptop bag", "men's formal shirts", "formal pants", "leather belts", "men's watches", "Bangladesh", "Vesture’s"],
  openGraph: {
    type: "website",
    siteName: "Vesture’s",
    title: "Vesture’s — Leather Bags & Formal Wear",
    description: SITE.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Vesture’s — premium men's fashion" }],
    locale: "en_BD",
  },
  twitter: { card: "summary_large_image", title: "Vesture’s", description: SITE.description, images: ["/og.jpg"] },
  icons: { icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/icons/icon.png", type: "image/png", sizes: "512x512" }], apple: "/icons/apple-icon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, design] = await Promise.all([listProducts(), getDesign()]);
  return (
    <html lang="en" data-card={design.card} data-hero={design.hero} className={isDark(design) ? "dark" : undefined}>
      <head>
        <meta name="theme-color" content={design.bg} />
        <style id="site-theme" dangerouslySetInnerHTML={{ __html: themeCss(design) }} />
      </head>
      <body>
        <CatalogProvider products={products}>
          <SiteChrome footer={<Footer />}>{children}</SiteChrome>
        </CatalogProvider>
      </body>
    </html>
  );
}
