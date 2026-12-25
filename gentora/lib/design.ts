/**
 * Site design chosen in the admin (Web Design page): hero animation, card style and colours.
 * Stored as one JSON row in the D1 "settings" table and applied by the root layout.
 */
export const HEROES = [
  { id: "zoom", name: "Cinematic zoom", note: "Full-screen photos. Scrolling pulls the photo back into a frame that flies into New arrivals." },
  { id: "film", name: "Film strip", note: "Looks slide sideways like a film reel as you scroll; the last one drops into New arrivals." },
  { id: "curtain", name: "Split curtain", note: "The photo opens like a curtain from the middle and New arrivals rises up behind it." },
  { id: "runway", name: "Editorial runway", note: "Models step forward one by one, then the picture glides into New arrivals." },
] as const;

export const CARDS = [
  { id: "classic", name: "Classic", note: "Square photo, details below." },
  { id: "rounded", name: "Rounded", note: "Soft rounded corners on photos and buttons." },
  { id: "soft", name: "Soft card", note: "Light card with padding and a gentle shadow." },
  { id: "framed", name: "Framed", note: "Thin border around each product, text centred." },
] as const;

export const THEMES = [
  { name: "Soft grey", bg: "#f4f4f2", fg: "#161514", accent: "#161514" },
  { name: "Cream", bg: "#f3eee5", fg: "#161514", accent: "#161514" },
  { name: "White", bg: "#ffffff", fg: "#111111", accent: "#111111" },
  { name: "Warm sand", bg: "#eadfcf", fg: "#2a1f17", accent: "#5a3424" },
  { name: "Olive", bg: "#eef0e6", fg: "#1d2317", accent: "#3f4f2a" },
  { name: "Navy night", bg: "#121826", fg: "#eef1f6", accent: "#c9a46a" },
  { name: "Charcoal", bg: "#161514", fg: "#f4f4f2", accent: "#f4f4f2" },
] as const;

export type HeroKind = (typeof HEROES)[number]["id"];
export type CardKind = (typeof CARDS)[number]["id"];
export interface Design { hero: HeroKind; card: CardKind; bg: string; fg: string; accent: string }

export const DEFAULT_DESIGN: Design = { hero: "zoom", card: "classic", bg: "#f4f4f2", fg: "#161514", accent: "#161514" };

const HEX = /^#[0-9a-f]{6}$/i;
export function cleanDesign(v: Partial<Design> | null | undefined): Design {
  const d = v ?? {};
  return {
    hero: HEROES.some((h) => h.id === d.hero) ? (d.hero as HeroKind) : DEFAULT_DESIGN.hero,
    card: CARDS.some((c) => c.id === d.card) ? (d.card as CardKind) : DEFAULT_DESIGN.card,
    bg: HEX.test(d.bg ?? "") ? d.bg!.toLowerCase() : DEFAULT_DESIGN.bg,
    fg: HEX.test(d.fg ?? "") ? d.fg!.toLowerCase() : DEFAULT_DESIGN.fg,
    accent: HEX.test(d.accent ?? "") ? d.accent!.toLowerCase() : DEFAULT_DESIGN.accent,
  };
}

type RGB = [number, number, number];
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
const lum = ([r, g, b]: RGB) => {
  const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const trip = (c: RGB) => c.join(" ");

export const isDark = (d: Design) => lum(rgb(d.bg)) < 0.25;

/** CSS variables for the chosen colours (Tailwind reads the --c-* triplets, the home page reads --mi/--bg2/--sf). */
export function themeCss(d: Design): string {
  const bg = rgb(d.bg), fg = rgb(d.fg), ac = rgb(d.accent);
  const onAc: RGB = lum(ac) > 0.45 ? [22, 21, 20] : [244, 244, 242];
  const v = {
    "--c-bg": trip(bg),
    "--c-surface": trip(mix(bg, fg, 0.045)),
    "--c-surface-2": trip(mix(bg, fg, 0.09)),
    "--c-fg": trip(fg),
    "--c-muted": trip(mix(fg, bg, 0.45)),
    "--c-gold": trip(ac),
    "--c-gold-soft": trip(mix(ac, bg, 0.35)),
    "--c-on-gold": trip(onAc),
    "--c-hv": trip(mix(ac, bg, 0.22)),
    "--c-hv-fg": trip(onAc),
  };
  return `:root{${Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";")};color-scheme:${isDark(d) ? "dark" : "light"}}`;
}
