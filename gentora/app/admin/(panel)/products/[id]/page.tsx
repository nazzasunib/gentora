import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductRow } from "@/lib/db";
import { ProductForm } from "../../../ui";
import { PageTitle } from "../../bits";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductRow(id);
  if (!product) notFound();
  return (
    <>
      <Link href="/admin/products" className="text-[13px] text-muted hover:underline">← Products</Link>
      <div className="mt-3"><PageTitle title={product.name} sub={<><Link href={`/product/${product.slug}`} target="_blank" className="underline-offset-4 hover:underline">View in store ↗</Link></> as unknown as string} /></div>
      <ProductForm product={product} />
    </>
  );
}
