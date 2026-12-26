import Link from "next/link";
import { Plus } from "lucide-react";
import { listProducts } from "@/lib/db";
import { getCategory, LEGACY_PHOTOS, products as starterProducts } from "@/data/products";
import { formatBDT } from "@/lib/utils";
import { deleteProductAction, importStarterAction, toggleProductAction } from "../../actions";
import { DeleteButton } from "../../ui";
import { PageTitle } from "../bits";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").toLowerCase();
  const all = await listProducts({ includeInactive: true, withCost: true });
  const list = q ? all.filter((p) => `${p.name} ${p.category} ${p.slug}`.toLowerCase().includes(q)) : all;
  const byId = new Map(all.map((p) => [p.id, p]));
  const pending = starterProducts.filter((s) => { const p = byId.get(s.id); return !p || (LEGACY_PHOTOS[s.id] && p.images[0]?.includes(LEGACY_PHOTOS[s.id])); }).length;
  return (
    <>
      <PageTitle title="Products" sub={`${all.length} products in the catalogue`} action={<Link href="/admin/products/new" className="btn-gold"><Plus size={15} /> Add product</Link>} />
      {sp.saved && <p className="mb-5 border border-[#3c7a4a]/40 bg-[#3c7a4a]/10 px-4 py-3 text-[13px] text-[#2c5c37]">Saved “{sp.saved}”.</p>}
      {sp.deleted && <p className="mb-5 border border-line bg-[#fff]/70 px-4 py-3 text-[13px]">Product deleted.</p>}
      {pending > 0 && (
        <form action={importStarterAction} className="mb-5 border border-line bg-[#fff]/70 p-5">
          <p className="mb-3 text-[14px]">{all.length === 0 ? `Your catalogue is empty. Import the ${starterProducts.length} products to begin.` : `${pending} products are new or have new photos. Your own changes to names, prices and stock are kept, and the old placeholder bags are hidden.`} You can edit or delete them afterwards.</p>
          <button className="btn-gold">{all.length === 0 ? "Import starter catalogue" : "Add the new products"}</button>
        </form>
      )}
      <form className="mb-5"><input name="q" defaultValue={sp.q} placeholder="Search products…" className="w-full max-w-sm border border-line bg-[#fff] px-3.5 py-2.5 text-[14px] text-deep outline-none focus:border-deep" /></form>
      <div className="overflow-x-auto border border-line bg-[#fff]/70">
        <table className="w-full min-w-[980px] text-left text-[14px]">
          <thead className="border-b border-line text-[12px] text-muted"><tr><th className="px-4 py-3 font-medium">Product</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Price</th><th className="px-4 py-3 font-medium">Buying</th><th className="px-4 py-3 font-medium">Profit / unit</th><th className="px-4 py-3 font-medium">Stock</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3" /></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => (
              <tr key={p.id} className="align-middle">
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:underline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0]?.includes("unsplash.com") ? `${p.images[0].split("?")[0]}?w=96&h=120&fit=crop&q=60` : p.images[0]} alt="" className="h-12 w-10 shrink-0 bg-surface object-cover" />
                    <span className="font-medium">{p.name}</span>
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted">{getCategory(p.category)?.name}</td>
                <td className="px-4 py-3 tabular-nums">{formatBDT(p.price)}{p.compareAt ? <span className="ml-1.5 text-[12px] text-muted line-through">{formatBDT(p.compareAt)}</span> : null}</td>
                <td className="px-4 py-3 tabular-nums text-muted">{p.cost != null ? formatBDT(p.cost) : <Link href={`/admin/products/${p.id}`} className="text-[12px] underline-offset-2 hover:underline">Add</Link>}</td>
                <td className={`px-4 py-3 tabular-nums ${p.cost != null && p.price - p.cost < 0 ? "text-[#8c3b27]" : "text-[#2c5c37]"}`}>{p.cost != null ? `${formatBDT(p.price - p.cost)} (${Math.round(((p.price - p.cost) / p.price) * 100)}%)` : "—"}</td>
                <td className={`px-4 py-3 tabular-nums ${(p.stock ?? 0) <= 3 ? "text-[#8c3b27]" : ""}`}>{p.stock ?? 0}{p.colors.some((c) => c.stock != null) && (
                  <span className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-muted">{p.colors.filter((c) => c.stock != null).map((c) => (
                    <span key={c.name} className={`flex items-center gap-1 ${c.stock === 0 ? "text-[#8c3b27]" : ""}`}><i className="inline-block h-2 w-2 rounded-full border border-black/10" style={{ background: c.hex }} />{c.name} {c.stock}</span>
                  ))}</span>
                )}</td>
                <td className="px-4 py-3">
                  <form action={toggleProductAction}><input type="hidden" name="id" value={p.id} />
                    <button className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${p.active !== false ? "bg-[#d8ecd9] text-[#2c5c37]" : "bg-black/10 text-muted"}`} title="Click to toggle">{p.active !== false ? "Visible" : "Hidden"}</button>
                  </form>
                </td>
                <td className="px-4 py-3 text-right"><div className="flex justify-end gap-4"><Link href={`/admin/products/${p.id}`} className="text-[13px] font-medium hover:underline">Edit</Link><DeleteButton action={deleteProductAction} id={p.id} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="px-4 py-8 text-[14px] text-muted">No products match.</p>}
      </div>
    </>
  );
}
