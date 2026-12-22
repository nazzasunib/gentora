import Link from "next/link";
import { ProductForm } from "../../../ui";
import { PageTitle } from "../../bits";

export const metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <>
      <Link href="/admin/products" className="text-[13px] text-muted hover:underline">← Products</Link>
      <div className="mt-3"><PageTitle title="New product" /></div>
      <ProductForm />
    </>
  );
}
