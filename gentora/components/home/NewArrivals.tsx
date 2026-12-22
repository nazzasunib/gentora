import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { listProducts } from "@/lib/db";

export default async function NewArrivals() {
  const list = (await listProducts()).filter((p) => p.isNew).slice(0, 7);
  return (
    <section className="bg-ink py-20 lg:py-28" aria-label="New arrivals">
      <div className="container-site">
        <SectionHeading title="New arrivals" action={<Link href="/shop?filter=new" className="link-arrow">Shop all new in <span aria-hidden>→</span></Link>} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
          {list.map((p, i) => (
            <div key={p.id} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}>
              <ProductCard product={p} index={i} large={i === 0} priority={i === 0} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
