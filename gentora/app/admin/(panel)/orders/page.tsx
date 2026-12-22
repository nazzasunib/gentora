import Link from "next/link";
import { listOrders } from "@/lib/db";
import { formatBDT, cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";
import { PageTitle, StatusBadge, fmtDate } from "../bits";

export const metadata = { title: "Orders" };
const TABS: (OrderStatus | "all")[] = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "all" } = await searchParams;
  const all = await listOrders(1000).catch(() => []);
  const list = status === "all" ? all : all.filter((o) => o.status === status);
  return (
    <>
      <PageTitle title="Orders" sub={`${all.length} orders`} />
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <Link key={t} href={t === "all" ? "/admin/orders" : `/admin/orders?status=${t}`} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] capitalize", status === t ? "border-deep bg-deep text-[#fff]" : "border-line hover:border-deep")}>
            {t} <span className="opacity-60">{t === "all" ? all.length : all.filter((o) => o.status === t).length}</span>
          </Link>
        ))}
      </div>
      <div className="overflow-x-auto border border-line bg-[#fff]/70">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="border-b border-line text-[12px] text-muted"><tr><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Customer</th><th className="px-4 py-3 font-medium">Items</th><th className="px-4 py-3 font-medium">Total</th><th className="px-4 py-3 font-medium">Payment</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((o) => (
              <tr key={o.id} className="hover:bg-black/[0.03]">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.id}</Link><p className="text-[12px] text-muted">{fmtDate(o.createdAt)}</p></td>
                <td className="px-4 py-3">{o.customer.name}<p className="text-[12px] text-muted">{o.customer.phone}</p></td>
                <td className="px-4 py-3 tabular-nums">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                <td className="px-4 py-3 tabular-nums">{formatBDT(o.total)}</td>
                <td className="px-4 py-3 uppercase text-[12px]">{o.payment}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="px-4 py-8 text-[14px] text-muted">No orders here yet.</p>}
      </div>
    </>
  );
}
