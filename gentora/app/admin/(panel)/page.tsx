import Link from "next/link";
import { listOrders, listProducts } from "@/lib/db";
import { formatBDT } from "@/lib/utils";
import { PageTitle, StatusBadge, fmtDate } from "./bits";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const [orders, products] = await Promise.all([listOrders(500).catch(() => []), listProducts({ includeInactive: true })]);
  const live = orders.filter((o) => o.status !== "cancelled");
  const revenue = live.reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "pending").length;
  const low = products.filter((p) => (p.stock ?? 0) <= 3).slice(0, 6);
  const stats = [
    { label: "Revenue (excl. cancelled)", value: formatBDT(revenue) },
    { label: "Orders", value: String(orders.length) },
    { label: "Pending orders", value: String(pending) },
    { label: "Products", value: `${products.filter((p) => p.active !== false).length} / ${products.length}`, hint: "visible / total" },
  ];
  return (
    <>
      <PageTitle title="Dashboard" sub="Your store at a glance." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-line bg-[#fff]/70 p-5">
            <p className="text-[12px] text-muted">{s.label}</p>
            <p className="mt-2 text-[26px] font-medium tabular-nums">{s.value}</p>
            {s.hint && <p className="text-[11px] text-muted">{s.hint}</p>}
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-line bg-[#fff]/70">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-[15px] font-semibold">Recent orders</h2><Link href="/admin/orders" className="text-[13px] underline-offset-4 hover:underline">View all</Link></div>
          {orders.length === 0 ? <p className="px-5 py-8 text-[14px] text-muted">No orders yet. They appear here as soon as a customer checks out.</p> : (
            <ul className="divide-y divide-line">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-black/[0.03]">
                  <div><p className="text-[14px] font-medium">{o.customer.name}</p><p className="text-[12px] text-muted">{o.id} · {fmtDate(o.createdAt)}</p></div>
                  <div className="flex items-center gap-3"><span className="text-[14px] tabular-nums">{formatBDT(o.total)}</span><StatusBadge status={o.status} /></div>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="border border-line bg-[#fff]/70">
          <div className="border-b border-line px-5 py-4"><h2 className="text-[15px] font-semibold">Low stock (3 or fewer)</h2></div>
          {low.length === 0 ? <p className="px-5 py-8 text-[14px] text-muted">All products are well stocked.</p> : (
            <ul className="divide-y divide-line">
              {low.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between px-5 py-3 text-[14px] hover:bg-black/[0.03]"><span>{p.name}</span><span className="tabular-nums text-[#8c3b27]">{p.stock}</span></Link></li>)}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
