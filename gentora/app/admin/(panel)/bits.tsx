import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-[#f3e3c3] text-[#7a5413]",
  confirmed: "bg-[#dbe6f5] text-[#24446e]",
  shipped: "bg-[#e3dcf3] text-[#4b3577]",
  delivered: "bg-[#d8ecd9] text-[#2c5c37]",
  cancelled: "bg-[#eedad5] text-[#8c3b27]",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize", STATUS_STYLE[status])}>{status}</span>;
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-medium leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-[14px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const fmtDate = (s: string) => {
  const d = new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z");
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
};
