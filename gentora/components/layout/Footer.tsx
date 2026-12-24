import Link from "next/link";
import { Banknote, Facebook, Headset, Instagram, Mail, MapPin, Phone, RotateCcw, Truck } from "lucide-react";
import { categories } from "@/data/products";
import { LogoMark } from "@/components/ui/Logo";
import { formatBDT, SITE } from "@/lib/utils";

const TRUST = [
  { Icon: Truck, t: `Free delivery over ${formatBDT(SITE.freeShippingThreshold)}`, d: `Otherwise ${formatBDT(SITE.shippingFee)}, nationwide` },
  { Icon: Banknote, t: "Cash on Delivery", d: "Pay when your order arrives" },
  { Icon: RotateCcw, t: "7-day easy returns", d: "On unworn items" },
  { Icon: Headset, t: "Real human support", d: "We call to confirm every order" },
];
const COLS = [
  { t: "Shop", l: categories.filter((c) => c.group === "bags").map((c) => [c.name, `/shop?category=${c.id}`]) },
  { t: "Help", l: [["Shipping & Delivery", "/help/shipping"], ["Return Policy", "/help/returns"], ["FAQ", "/help/faq"], ["Contact Us", "/help/contact"]] },
  { t: "Company", l: [["About Us", "/about"], ["All Products", "/shop"], ["Terms & Conditions", "/help/terms"], ["Privacy Policy", "/help/privacy"]] },
];

export default function Footer() {
  const { contact: c, social } = SITE;
  const lines = [
    { Icon: Mail, v: c.email, href: `mailto:${c.email}` },
    { Icon: Phone, v: c.phone, href: `tel:${c.phone.replace(/[^\d+]/g, "")}` },
    { Icon: MapPin, v: c.address },
  ].filter((x) => x.v);
  const soc = [{ Icon: Facebook, n: "Facebook", href: social.facebook }, { Icon: Instagram, n: "Instagram", href: social.instagram }].filter((x) => x.href);
  return (
    <footer className="mf">
      <div className="m-w">
        <div style={{ height: 1 }} />
        <div className="mf-tw tmq">
          <div className="tmq-in">
            {[0, 1, 2, 3].map((k) => (
              <ul key={k} aria-hidden={k > 0 || undefined}>
                {TRUST.map(({ Icon, t, d }) => <li key={t}><span className="ic"><Icon size={19} strokeWidth={1.7} /></span><div><b>{t}</b><small>{d}</small></div></li>)}
              </ul>
            ))}
          </div>
        </div>
        <div className="mf-g">
          <div>
            <Link href="/" aria-label="Vesture’s — home" className="block w-fit text-[#f3eee5]"><LogoMark className="h-14" /></Link>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-[#b9b1a4]">Leather bags by LeatherDot, with formal shirts, trousers, belts and watches. Delivered across Bangladesh.</p>
            {lines.length > 0 && <ul className="mt-5 space-y-3 text-[14px]">{lines.map(({ Icon, v, href }) => <li key={v} className="flex items-center gap-2.5"><Icon size={15} />{href ? <a href={href}>{v}</a> : v}</li>)}</ul>}
            {soc.length > 0 && <div className="mt-5 flex gap-2">{soc.map(({ Icon, n, href }) => <a key={n} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Vesture’s on ${n}`} className="grid h-10 w-10 place-items-center rounded-full border border-[#f3eee5]/25"><Icon size={16} /></a>)}</div>}
          </div>
          {COLS.map((col) => (
            <nav key={col.t} aria-label={col.t}><h2>{col.t}</h2><ul>{col.l.map(([n, h]) => <li key={n}><Link href={h}>{n}</Link></li>)}</ul></nav>
          ))}
        </div>
        <div className="mf-b"><p>© {new Date().getFullYear()} Vesture’s. All rights reserved.</p><div>We accept <span className="m">Cash on Delivery</span></div></div>
      </div>
    </footer>
  );
}
