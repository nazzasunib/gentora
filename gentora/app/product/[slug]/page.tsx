import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory } from "@/data/products";
import { listProducts } from "@/lib/db";
import ProductDetail from "./ProductDetail";
import { SITE } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = (await listProducts()).find((x) => x.slug === slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: `${p.short} ${p.description}`.slice(0, 158),
    openGraph: { title: `${p.name} · Vesture’s`, description: p.short, images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = await listProducts();
  const product = products.find((x) => x.slug === slug);
  if (!product) notFound();
  const related = products.filter((p) => p.id !== product.id && (p.category === product.category || getCategory(p.category)?.group === getCategory(product.category)?.group)).slice(0, 10);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "Vesture’s" },
    category: getCategory(product.category)?.name,
    image: product.images.map((i) => (i.startsWith("/") ? `${SITE.url}${i}` : i)),
    offers: { "@type": "Offer", priceCurrency: "BDT", price: product.price, availability: product.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} related={related} />
    </>
  );
}
