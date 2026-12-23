/**
 * Home page markup in the "Maison Editorial" design (ported from the owner's store template),
 * filled with Vesture's catalogue and copy. Plain HTML string: the animation engine
 * (engine.ts) re-orders and swaps cards, so React must not own these nodes.
 */
import type { Product } from "@/lib/types";
import { categories, officeLook } from "@/data/products";
import { IMG, SCENE } from "@/data/images";
import { discountPct, formatBDT, SITE } from "@/lib/utils";

const P: Record<string, string> = {
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
};
const icon = (n: string) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Unsplash resizes through its own URL parameters. */
export const sized = (url: string, w: number) => (/images\.unsplash\.com/.test(url) ? url.replace(/([?&])w=\d+/, `$1w=${w}`) : url);
const im = (p: Product, w: number, i = 0) => esc(sized(p.images[i] ?? p.images[0] ?? "", w));
const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
const href = (p: Product) => `/product/${esc(p.slug)}`;
const out = (p: Product) => p.stock !== undefined && p.stock <= 0;
const was = (p: Product) => (discountPct(p.price, p.compareAt) ? ` <s>${formatBDT(p.compareAt!)}</s>` : "");

/** pos: which part of the photo stays in view when the screen is narrow (keeps the bag visible). */
const LOOKS = [
  { image: SCENE.espresso, pos: "70%", items: ["executive-zip-briefcase", "commuter-laptop-briefcase", "slimline-document-briefcase", "heritage-briefcase"] },
  { image: SCENE.cityTan, pos: "85%", items: ["city-tan-briefcase", "slim-laptop-messenger", "hand-strap-portfolio", "everyday-work-tote"] },
  { image: SCENE.burgundy, pos: "8%", items: ["chairman-hard-briefcase", "classic-attache-case", "double-buckle-briefcase", "crimson-document-briefcase"] },
  { image: SCENE.crimson, pos: "50%", items: ["crimson-document-briefcase", "flap-front-briefcase", "vintage-frame-satchel", "weathered-office-messenger"] },
  { image: SCENE.portfolio, pos: "50%", items: ["hand-strap-portfolio", "slim-meeting-folio", "zip-laptop-sleeve", "black-office-backpack"] },
];

function mCard(p: Product, big = false) {
  const off = discountPct(p.price, p.compareAt);
  const tag = off ? `-${off}%` : p.badge === "New Arrival" ? "New" : (p.badge ?? "");
  const id = esc(p.id);
  return `<article class="mc${big ? " big" : ""}" data-pid="${id}"><div class="mc-im"><a href="${href(p)}" tabindex="-1" aria-hidden="true"><img src="${im(p, big ? 1000 : 700)}" alt="" loading="lazy"></a>${tag ? `<span class="mc-tag">${esc(tag)}</span>` : ""}<button type="button" class="mc-w wish" data-wish="${id}" aria-label="Save ${esc(p.name)}">${icon("heart")}</button>${out(p) ? "" : `<button type="button" class="mc-q" data-add="${id}">Quick add ${icon("cart")}</button>`}</div><div class="mc-bd"><h3><a href="${href(p)}">${esc(p.name)}</a></h3><b>${formatBDT(p.price)}${was(p)}</b></div><p class="mc-c">${esc(catName(p.category))}</p></article>`;
}

const chunk = <T,>(l: T[], n: number) => Array.from({ length: Math.floor(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));

export function homeHtml(products: Product[]): string {
  const list = products.filter((p) => p.images.length);
  if (!list.length) return `<div class="m-w" style="padding-top:160px;padding-bottom:120px;text-align:center">Products are coming soon.</div>`;
  const bySlug = (s: string) => list.find((p) => p.slug === s);
  const family = (g: "apparel" | "accessories") => list.filter((p) => categories.find((c) => c.id === p.category)?.group === g);

  // ---- hero looks
  const looks = LOOKS.map((l) => ({ image: l.image, pos: l.pos, items: l.items.map(bySlug).filter((p): p is Product => !!p) })).filter((l) => l.items.length);
  if (!looks.length) list.slice(0, 5).forEach((p) => looks.push({ image: p.images[0], pos: "50%", items: [p] }));

  // ---- new arrivals: five cards per side of the box, bags first
  const bags = list.filter((p) => p.category === "bags");
  const used = new Set<string>();
  const take = (l: Product[]) => { const g = l.filter((p) => !used.has(p.id)).slice(0, 5); if (g.length === 5) g.forEach((p) => used.add(p.id)); return g; };
  const fresh = list.filter((p) => p.isNew);
  const groups = [
    { t: "New bags", l: take([...bags.filter((p) => p.isNew), ...bags, ...fresh, ...list].filter((p, i, a) => a.indexOf(p) === i)) },
    { t: "Briefcases", l: take(bags.filter((p) => /briefcase|attach/i.test(p.name))) },
    { t: "Everyday carry", l: take(bags) },
    { t: "Formal wear", l: take(family("apparel")) },
  ].filter((g, i) => !i || g.l.length === 5);

  const deals = list.filter((p) => discountPct(p.price, p.compareAt) > 0).sort((a, b) => discountPct(b.price, b.compareAt) - discountPct(a.price, a.compareAt)).slice(0, 8);
  const maxOff = deals.length ? discountPct(deals[0].price, deals[0].compareAt) : 0;

  // ---- best sellers: rows of four, best first
  const families = [
    { g: "bags", f: bags },
    { g: "apparel", f: family("apparel") },
    { g: "accessories", f: family("accessories").filter((p) => p.category !== "bags") },
  ];
  const rows = families.flatMap(({ g, f }) => chunk([...f.filter((p) => p.isBestSeller), ...f.filter((p) => !p.isBestSeller)], 4).slice(0, 2).map((l) => ({ g, l })));
  if (!rows.length) rows.push({ g: "apparel", l: list.slice(0, 4) });

  const lookItems = officeLook.items.flatMap((i) => { const p = list.find((x) => x.id === i.productId); return p ? [{ p, x: i.x, y: i.y }] : []; });
  const look = lookItems.map((i) => i.p);
  const spots = lookItems.map((i) => [i.x, i.y]);
  // the bag wall: bags not already in the first new-arrivals view
  const wall = [...bags.filter((p) => !groups[0].l.includes(p)), ...bags.filter((p) => groups[0].l.includes(p))].slice(0, 8);
  const free = formatBDT(SITE.freeShippingThreshold);
  const trust = [
    ["truck", `Free delivery over ${free}`, `Otherwise ${formatBDT(SITE.shippingFee)}, nationwide`],
    ["cash", "Cash on Delivery", "Pay when your order arrives"],
    ["rotate", "7-day easy returns", "On unworn items"],
    ["shield", "Quality checked", "Inspected before it ships"],
  ];
  const promo = [
    { k: "Office bags", t: "One good bag,", a: "every working day.", d: "Briefcases, laptop bags and folios that belong beside a suit.", c: "Shop office bags", h: "/shop?category=bags", i: SCENE.attache },
    ...(maxOff ? [{ k: `Special collection · up to ${maxOff}% off`, t: "Upgrade your professional style,", a: "for less.", d: "Discover selected essentials for a sharper everyday look.", c: "Shop the offers", h: "/shop?filter=sale", i: IMG.offers }] : []),
    { k: "Formal wear", t: "Dress sharp.", a: "Lead with confidence.", d: "Formal shirts and tailored trousers for the modern professional.", c: "Shop shirts", h: "/shop?category=shirts", i: IMG.heroAlt },
  ];

  return `
<section class="m-run" id="mrun" style="--n:${looks.length}"><div class="m-stage"><div class="m-wrap m-w">
  <div class="m-copy"><p class="m-k">Premium office bags · Bangladesh</p>
    <h1 class="m-h">Carry the day <em>with confidence.</em></h1>
    <p class="m-p">Briefcases, laptop bags and folios for the modern professional, with the formal wear to match. Cash on Delivery nationwide.</p></div>
  <div class="m-imgs">${looks.map((L, i) => `<a class="m-img" data-i="${i}" href="${href(L.items[0])}" aria-label="${esc(L.items[0].name)}"><span class="m-fr"><span class="m-bk" style="background-image:url('${esc(sized(L.image, 200))}')"></span></span><img src="${esc(sized(L.image, 1200))}" alt="" style="object-position:${L.pos} 50%" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></a>`).join("")}</div>
  <aside class="m-side"><p class="m-in">In this look</p><div class="m-lists">${looks.map((L, i) => {
    const p = L.items[0], off = discountPct(p.price, p.compareAt), more = L.items.slice(1, 4);
    return `<div class="m-list m-det${i ? "" : " on"}" data-i="${i}"><h3><a href="${href(p)}">${esc(p.name)}</a></h3><p class="m-dp">${formatBDT(p.price)}${was(p)}${off ? ` <em>-${off}%</em>` : ""}</p>${p.short ? `<p class="m-ds">${esc(p.short)}</p>` : ""}${more.length ? `<div class="m-more">${more.map((x) => `<a href="${href(x)}" title="${esc(x.name)}" aria-label="${esc(x.name)}"><img src="${im(x, 240)}" alt=""${i ? ' loading="lazy"' : ""}></a>`).join("")}</div>` : ""}<div class="m-act">${out(p) ? "" : `<button type="button" class="m-addb" data-add="${esc(p.id)}">Add to bag</button>`}<a href="${href(p)}">View details</a><button type="button" class="wish" data-wish="${esc(p.id)}" aria-label="Save ${esc(p.name)}">${icon("heart")}</button></div></div>`;
  }).join("")}</div></aside>
</div></div></section>

<section class="m-sec" id="new"><div class="m-w"><div class="m-head"><h2>New arrivals<span class="m-nasi" data-nasec>${groups[0].t}</span></h2><a href="/shop?filter=new">Shop all new in ${icon("arrow")}</a></div>
<div class="m-na"><div class="m-nas" aria-hidden="true"><i data-nasec>${groups[0].t}</i></div><div class="m-bento" data-anim="cube" data-names="${groups.map((g) => g.t).join("|")}" data-groups="${groups.map((g) => g.l.map((p) => esc(p.id)).join(",")).join("|")}">${groups[0].l.map((p, i) => mCard(p, i === 0)).join("")}</div></div></div></section>

<section class="m-trust"><div class="m-w"><ul>${trust.map(([ic, t, d]) => `<li>${icon(ic)}<div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ul></div></section>

${wall.length >= 4 ? `<section class="m-sec" id="bags"><div class="m-w"><div class="m-head"><div><p class="m-k">Briefcases, laptop bags, folios and totes</p><h2>The office bag collection</h2></div><a href="/shop?category=bags">All ${bags.length} bags ${icon("arrow")}</a></div><div class="m-grid4 m-wall">${wall.slice(0, wall.length >= 8 ? 8 : 4).map((p) => mCard(p)).join("")}</div></div></section>` : ""}

<section class="m-sec" id="cats"${wall.length >= 4 ? ' style="padding-top:0"' : ""}><div class="m-w"><div class="m-head"><h2>Shop by category</h2><a href="/shop">View all ${icon("arrow")}</a></div>
<ul class="m-cats">${categories.map((c) => { const n = list.filter((p) => p.category === c.id).length; return `<li><a href="/shop?category=${c.id}"><div class="m-cim"><img src="${esc(sized(c.image, 700))}" alt="" loading="lazy"></div><h3>${esc(c.name)}</h3><p>${n} product${n === 1 ? "" : "s"}</p></a></li>`; }).join("")}</ul></div></section>

${deals.length ? `<section class="m-rail" id="deals"><div class="m-w"><p class="m-k">Limited-time prices</p><h2>Today’s deals</h2></div>
<div class="m-bar-wrap m-deck" data-anim="shuffle"><ul class="m-hang">${deals.map((p) => `<li><div class="dk"><a class="dk-f" href="${href(p)}"><div class="m-hi"><img src="${im(p, 500)}" alt="" loading="lazy"><em>-${discountPct(p.price, p.compareAt)}%</em></div><b>${esc(p.name)}</b><span>${formatBDT(p.price)}${was(p)}</span></a><div class="dk-b" aria-hidden="true"><img src="/brand/seal.png" alt=""><i>Vesture’s</i></div></div></li>`).join("")}</ul></div>
<div class="m-w" style="text-align:center"><a class="m-out" href="/shop?filter=sale">See all deals</a></div>
<div class="m-marq"><div>${Array(3).fill("<span>Cash on delivery</span><span>Nationwide delivery</span><span>7-day returns</span><span>Quality checked</span><span>Vesture’s</span>").join("")}</div></div></section>` : ""}

${look.length > 1 ? `<section class="m-sec m-stl"><div class="m-w"><div class="m-head"><div><p class="m-k">Shop the look</p><h2>The complete office look</h2></div></div>
<div class="m-stlg"><div class="m-stlim"><img src="${esc(sized(officeLook.image, 1200))}" alt="Man in a dark coat and tie carrying a tan briefcase" loading="lazy">${look.map((p, i) => `<button type="button" class="m-dot${i ? "" : " on"}" style="left:${spots[i][0]}%;top:${spots[i][1]}%" data-dot="${i}" aria-label="${esc(p.name)}">${i + 1}</button>`).join("")}<p>Tap a dot to find the piece</p></div>
<div><p class="m-in">In this look</p><ul class="m-list on m-stll">${look.map((p, i) => `<li data-dotli="${i}" class="${i ? "" : "hl"}"><a href="${href(p)}"><img src="${im(p, 240)}" alt="" loading="lazy"><i>${i + 1}</i></a><div><a href="${href(p)}">${esc(p.name)}</a><span>${formatBDT(p.price)}</span></div><button type="button" class="m-plus" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to bag">+</button></li>`).join("")}</ul>
<div class="m-bundle"><div><b>Complete the look</b><span>All ${look.length} pieces in one order</span></div><b>${formatBDT(look.reduce((a, p) => a + p.price, 0))}</b><button type="button" class="m-black" data-addall="1">Add full look to bag ${icon("arrow")}</button></div></div></div></div></section>` : ""}

<section class="m-sec m-story"><div class="m-w"><p class="m-k">The Vesture’s philosophy</p><p class="m-big">The art of dressing well. <span>Timeless style and modern sophistication, with every detail selected for the modern professional.</span></p>
<ul class="m-stats"><li><b>${list.length}</b><span>Curated pieces</span></li><li><b>${categories.length}</b><span>Essential categories</span></li><li><b>${free}+</b><span>Free delivery</span></li><li><b>7 days</b><span>Easy returns</span></li></ul>
<ul class="m-vals"><li><b>Premium quality</b><span>Carefully selected products with quality materials and refined finishing.</span></li><li><b>Timeless style</b><span>Classic designs that work across professional settings.</span></li><li><b>Everyday comfort</b><span>Designed to keep you comfortable throughout your working day.</span></li></ul></div></section>

<section class="m-promo" data-promo>${promo.map((b, i) => `<div class="m-ps${i ? "" : " on"}"><div class="m-pbg" style="background-image:url('${esc(sized(b.i, 200))}')"></div><img class="m-pim" src="${esc(sized(b.i, 1200))}" alt="" loading="lazy"><div class="m-w"><div><p class="m-k">${b.k}</p><h2>${b.t} <em>${b.a}</em></h2></div><div><p>${b.d}</p><a class="m-white" href="${b.h}"${i ? ' tabindex="-1"' : ""}>${b.c} ${icon("arrow")}</a></div></div></div>`).join("")}</section>

<section class="m-sec"><div class="m-w"><div class="m-head"><h2>Best sellers</h2><a href="/shop?filter=best">View all ${icon("arrow")}</a></div><div class="m-grid4" data-anim="reveal" data-seq="${rows.map((r) => r.g).join("|")}" data-groups="${rows.map((r) => r.l.map((p) => esc(p.id)).join(",")).join("|")}">${rows[0].l.map((p) => mCard(p)).join("")}</div></div></section>
<template id="mpool">${list.map((p) => mCard(p)).join("")}</template>`;
}
