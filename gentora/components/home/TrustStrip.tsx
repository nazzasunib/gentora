import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { SITE, formatBDT } from "@/lib/utils";

export const TRUST = [
  { Icon: Truck, title: `Free delivery over ${formatBDT(SITE.freeShippingThreshold)}`, text: `Flat ${formatBDT(SITE.shippingFee)} below that, nationwide.` },
  { Icon: Banknote, title: "Cash on Delivery", text: "Pay when your order arrives." },
  { Icon: RotateCcw, title: "7-day easy returns", text: "Unworn items, original packaging." },
  { Icon: ShieldCheck, title: "Quality checked", text: "Every piece inspected before it ships." },
];

export default function TrustStrip() {
  return (
    <section aria-label="Why shop with us" className="border-y border-line bg-ink">
      <div className="container-site grid grid-cols-2 gap-x-6 gap-y-6 py-8 lg:grid-cols-4">
        {TRUST.map(({ Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon size={18} strokeWidth={1.6} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-[14px] font-medium">{title}</p>
              <p className="mt-0.5 text-[12px] text-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
