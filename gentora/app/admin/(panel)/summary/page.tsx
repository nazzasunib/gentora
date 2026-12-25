import Link from "next/link";
import { listOrders, listProducts } from "@/lib/db";
import { formatBDT } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";
import { PageTitle, StatusBadge } from "../bits";
import { cn } from "@/lib/utils";

export const metadata = { title: "Summary" };

const RANGES = [
  { id: "today", name: "Today", days: 1 },
  { id: "7d", name: "Last 7 days", days: 7 },
  { id: "30d", name: "Last 30 days", days: 30 },
  { id: "90d", name: "Last 90 days", days: 90 },
  { id: "all", name: "All time", days: 0 },
] as const;

const DHAKA = 6 * 3600 * 1000;
const when = (s: string) => new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z").getTime();
const dayKey = (t: number) => new Date(t + DHAKA).toISOString().slice(0, 10);
const money = (n: number) => (n < 0 ? "−" : "") + formatBDT(Math.abs(n));

export default async function SummaryPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const sp = await searchParams;
  const range = RANGES.find((r) => r.id === sp.range) ?? RANGES[2];
  const [orders, products] = await Promise.all([listOrders(5000).catch(() => [] as Order[]), listProducts({ includeInactive: true, withCost: true })]);
  const costOf = new Map(products.map((p) => [p.id, p.cost]));

  // the period starts at midnight in Dhaka
  const today0 = when(dayKey(Date.now()) + " 00:00:00") - DHAKA;
  const from = range.days ? today0 - (range.days - 1) * 86400000 : 0;
  const inRange = orders.filter((o) => when(o.createdAt) >= from);
  const live = inRange.filter((o) => o.status !== "cancelled");
  const cancelled = inRange.filter((o) => o.status === "cancelled");

  type Agg = { sales: number; cost: number; known: number; unknownQty: number; qty: number };
  const agg = (list: Order[]) => list.reduce<Agg>((a, o) => {
    for (const l of o.items) {
      const c = l.cost ?? costOf.get(l.productId);
      a.qty += l.qty; a.sales += l.price * l.qty;
      if (c == null) a.unknownQty += l.qty; else { a.cost += c * l.qty; a.known += l.price * l.qty; }
    }
    return a;
  }, { sales: 0, cost: 0, known: 0, unknownQty: 0, qty: 0 });
  const all = agg(live), done = agg(live.filter((o) => o.status === "delivered"));
  const profit = all.known - all.cost, realised = done.known - done.cost;
  const shipping = live.reduce((s, o) => s + o.shipping, 0);
  const margin = all.known ? Math.round((profit / all.known) * 100) : 0;

  // per product
  const rows = new Map<string, { name: string; qty: number; sales: number; cost: number | null }>();
  for (const o of live) for (const l of o.items) {
    const r = rows.get(l.productId) ?? { name: l.name, qty: 0, sales: 0, cost: 0 };
    const c = l.cost ?? costOf.get(l.productId);
    r.qty += l.qty; r.sales += l.price * l.qty;
    r.cost = c == null || r.cost == null ? null : r.cost + c * l.qty;
    rows.set(l.productId, r);
  }
  const top = [...rows.entries()].sort((a, b) => b[1].sales - a[1].sales).slice(0, 12);

  // per day (up to 30 bars)
  const days = range.days && range.days <= 30 ? Array.from({ length: range.days }, (_, i) => dayKey(from + i * 86400000)) : [];
  const byDay = new Map(days.map((d) => [d, { sales: 0, profit: 0 }]));
  for (const o of live) {
    const b = byDay.get(dayKey(when(o.createdAt)));
    if (!b) continue;
    for (const l of o.items) { const c = l.cost ?? costOf.get(l.productId); b.sales += l.price * l.qty; if (c != null) b.profit += (l.price - c) * l.qty; }
  }
  const peak = Math.max(1, ...[...byDay.values()].map((b) => b.sales));

  const statuses: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  const stockCost = products.reduce((s, p) => s + (p.cost ?? 0) * (p.stock ?? 0), 0);
  const stockValue = products.reduce((s, p) => s + (p.cost != null ? p.price * (p.stock ?? 0) : 0), 0);
  const noCost = products.filter((p) => p.cost == null && p.active !== false).length;

  const card = "border border-line bg-[#fff]/70 p-5";
  const stats = [
    { label: "Sales", value: money(all.sales), hint: `${live.length} orders · ${all.qty} items` },
    { label: "Buying cost", value: money(all.cost), hint: all.unknownQty ? `${all.unknownQty} items have no buying price` : "All items priced" },
    { label: profit >= 0 ? "Profit" : "Loss", value: money(profit), hint: `${margin}% margin`, tone: profit >= 0 ? "good" : "bad" },
    { label: "Profit on delivered orders", value: money(realised), hint: "Money already earned", tone: realised >= 0 ? "good" : "bad" },
    { label: "Delivery charges", value: money(shipping), hint: "Collected from customers" },
    { label: "Cancelled", value: String(cancelled.length), hint: money(cancelled.reduce((s, o) => s + o.subtotal, 0)) + " not sold" },
  ];

  return (
    <>
      <PageTitle title="Summary" sub="Sales, buying cost and profit or loss. Cancelled orders are left out." />
      <div className="mb-6 flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <Link key={r.id} href={`/admin/summary?range=${r.id}`} className={cn("rounded-full border px-4 py-1.5 text-[13px]", r.id === range.id ? "border-[#161514] bg-[#161514] text-[#fff]" : "border-line hover:border-[#161514]/40")}>{r.name}</Link>
        ))}
      </div>

      {noCost > 0 && (
        <p className="mb-6 border border-[#c9a227]/40 bg-[#f3e3c3]/50 px-4 py-3 text-[13px] text-[#7a5413]">
          {noCost} visible products have no buying price, so their profit can’t be counted. <Link href="/admin/products" className="font-medium underline">Add buying prices</Link>
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={card}>
            <p className="text-[12px] text-muted">{s.label}</p>
            <p className={cn("mt-2 text-[26px] font-medium tabular-nums", s.tone === "good" && "text-[#2c5c37]", s.tone === "bad" && "text-[#8c3b27]")}>{s.value}</p>
            <p className="text-[11px] text-muted">{s.hint}</p>
          </div>
        ))}
      </div>

      {days.length > 1 && (
        <section className={cn(card, "mt-6")}>
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-[15px] font-semibold">Day by day</h2>
            <p className="flex gap-4 text-[12px] text-muted"><span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 bg-[#c9c4bb]" /> Sales</span><span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 bg-[#2c5c37]" /> Profit</span></p></div>
          <div className="mt-5 flex h-48 items-end gap-1">
            {days.map((d) => { const b = byDay.get(d)!; return (
              <div key={d} className="group relative flex h-full flex-1 flex-col justify-end" title={`${d}: sales ${formatBDT(b.sales)}, profit ${money(b.profit)}`}>
                <div className="relative w-full bg-[#c9c4bb]" style={{ height: `${(b.sales / peak) * 100}%`, minHeight: b.sales ? 2 : 0 }}>
                  <div className={cn("absolute inset-x-0 bottom-0", b.profit >= 0 ? "bg-[#2c5c37]" : "bg-[#8c3b27]")} style={{ height: `${Math.min(100, (Math.abs(b.profit) / Math.max(1, b.sales)) * 100)}%` }} />
                </div>
              </div>
            ); })}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted"><span>{days[0].slice(5)}</span><span>{days[days.length - 1].slice(5)}</span></div>
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="overflow-x-auto border border-line bg-[#fff]/70">
          <h2 className="border-b border-line px-5 py-4 text-[15px] font-semibold">Products sold</h2>
          {top.length === 0 ? <p className="px-5 py-8 text-[14px] text-muted">No sales in this period yet.</p> : (
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="text-[12px] text-muted"><tr><th className="px-5 py-2 font-medium">Product</th><th className="px-3 py-2 font-medium">Sold</th><th className="px-3 py-2 font-medium">Sales</th><th className="px-3 py-2 font-medium">Cost</th><th className="px-5 py-2 text-right font-medium">Profit / loss</th></tr></thead>
              <tbody className="divide-y divide-line">
                {top.map(([id, r]) => { const pr = r.cost == null ? null : r.sales - r.cost; return (
                  <tr key={id}><td className="px-5 py-2.5"><Link href={`/admin/products/${id}`} className="hover:underline">{r.name}</Link></td><td className="px-3 py-2.5 tabular-nums">{r.qty}</td><td className="px-3 py-2.5 tabular-nums">{formatBDT(r.sales)}</td><td className="px-3 py-2.5 tabular-nums text-muted">{r.cost == null ? "—" : formatBDT(r.cost)}</td>
                    <td className={cn("px-5 py-2.5 text-right tabular-nums font-medium", pr == null ? "text-muted" : pr >= 0 ? "text-[#2c5c37]" : "text-[#8c3b27]")}>{pr == null ? "No buying price" : money(pr)}</td></tr>
                ); })}
              </tbody>
            </table>
          )}
        </section>
        <div className="space-y-6">
          <section className={card}>
            <h2 className="text-[15px] font-semibold">Orders by status</h2>
            <ul className="mt-4 space-y-2.5">
              {statuses.map((s) => { const l = inRange.filter((o) => o.status === s); return (
                <li key={s} className="flex items-center justify-between text-[14px]"><StatusBadge status={s} /><span className="tabular-nums">{l.length} · {formatBDT(l.reduce((a, o) => a + o.total, 0))}</span></li>
              ); })}
            </ul>
          </section>
          <section className={card}>
            <h2 className="text-[15px] font-semibold">Stock on hand</h2>
            <dl className="mt-4 space-y-2 text-[14px]">
              <div className="flex justify-between"><dt className="text-muted">Paid for (buying price × stock)</dt><dd className="tabular-nums">{formatBDT(stockCost)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Worth at selling price</dt><dd className="tabular-nums">{formatBDT(stockValue)}</dd></div>
              <div className="flex justify-between font-medium"><dt>Profit if all sold</dt><dd className="tabular-nums text-[#2c5c37]">{money(stockValue - stockCost)}</dd></div>
            </dl>
            <p className="mt-3 text-[11px] text-muted">Counts only products that have a buying price.</p>
          </section>
        </div>
      </div>
    </>
  );
}
