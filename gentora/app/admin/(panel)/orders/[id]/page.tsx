import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/db";
import { formatBDT } from "@/lib/utils";
import { orderStatusAction } from "../../../actions";
import { PageTitle, StatusBadge, fmtDate } from "../../bits";
import { Submit, field, label } from "../../../ui";

export const metadata = { title: "Order" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await getOrder(id);
  if (!o) notFound();
  const c = o.customer;
  return (
    <>
      <Link href="/admin/orders" className="text-[13px] text-muted hover:underline">← Orders</Link>
      <div className="mt-3"><PageTitle title={`Order ${o.id}`} sub={fmtDate(o.createdAt)} action={<StatusBadge status={o.status} />} /></div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="border border-line bg-[#fff]/70">
          <h2 className="border-b border-line px-5 py-4 text-[15px] font-semibold">Items</h2>
          <ul className="divide-y divide-line">
            {o.items.map((i, k) => (
              <li key={k} className="flex items-center gap-4 px-5 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {i.image && <img src={i.image.includes("unsplash.com") ? `${i.image.split("?")[0]}?w=96&h=120&fit=crop&q=60` : i.image} alt="" className="h-14 w-11 bg-surface object-cover" />}
                <div className="flex-1"><p className="text-[14px] font-medium">{i.name}</p><p className="text-[12px] text-muted">{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")} × {i.qty}</p></div>
                <p className="tabular-nums">{formatBDT(i.price * i.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-line px-5 py-4 text-[14px]">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatBDT(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{o.shipping ? formatBDT(o.shipping) : "Free"}</dd></div>
            <div className="flex justify-between text-[16px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatBDT(o.total)}</dd></div>
          </dl>
        </section>
        <div className="space-y-6">
          <section className="border border-line bg-[#fff]/70 p-5 text-[14px]">
            <h2 className="mb-3 text-[15px] font-semibold">Customer</h2>
            <p className="font-medium">{c.name}</p>
            <p><a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a></p>
            <p><a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a></p>
            <p className="mt-3 text-muted">{c.address}, {c.area}, {c.city}{c.postcode ? ` ${c.postcode}` : ""}</p>
            {c.notes && <p className="mt-3 border-l-2 border-line pl-3 text-muted">“{c.notes}”</p>}
            <p className="mt-3 text-[12px] uppercase text-muted">Payment: {o.payment}</p>
          </section>
          <section className="border border-line bg-[#fff]/70 p-5">
            <h2 className="mb-3 text-[15px] font-semibold">Update status</h2>
            <form action={orderStatusAction} className="space-y-3">
              <input type="hidden" name="id" value={o.id} />
              <div><label htmlFor="status" className={label}>Status</label>
                <select id="status" name="status" defaultValue={o.status} className={field}>
                  {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                </select>
              </div>
              <div><label htmlFor="note" className={label}>Internal note</label><textarea id="note" name="note" rows={2} defaultValue={o.note ?? ""} className={field} /></div>
              <Submit className="w-full">Save</Submit>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
