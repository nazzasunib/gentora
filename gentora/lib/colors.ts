/** Colour names for product variants: the nearest name to any picked or detected colour. */
export const COLOR_NAMES: [string, string][] = [
  ["Black", "#232324"], ["Charcoal", "#46484c"], ["Grey", "#8a8d91"], ["Light Grey", "#c9cbcd"], ["White", "#f6f6f4"], ["Off White", "#ece6d8"],
  ["Cream", "#e9dcc0"], ["Beige", "#d6c3a0"], ["Sand", "#c8ad85"], ["Camel", "#b8834f"], ["Tan", "#a8703f"], ["Cognac", "#9a4f23"],
  ["Brown", "#56342a"], ["Dark Brown", "#38221a"], ["Burgundy", "#6b1e2c"], ["Maroon", "#561a1f"], ["Red", "#b3262e"],
  ["Rust", "#a2482a"], ["Orange", "#d9752f"], ["Mustard", "#c99a2e"], ["Yellow", "#e8c547"], ["Olive", "#6b6a3a"], ["Khaki", "#a39a6b"],
  ["Forest Green", "#2f4a34"], ["Green", "#3f7d4a"], ["Sage", "#9aab8e"], ["Mint", "#a8d5c2"], ["Teal", "#2b6f6d"], ["Navy", "#1f2a44"],
  ["Blue", "#2e5aa8"], ["Sky Blue", "#8db8e0"], ["Denim", "#4a6584"], ["Purple", "#5a3e78"], ["Lavender", "#b5a7d3"], ["Pink", "#e3a1b3"], ["Blush", "#e9c3bb"],
];

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Distance that roughly follows how different two colours look (weighted RGB, "redmean"). */
const dist = (a: number[], b: number[]) => {
  const r = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return Math.sqrt((2 + r / 256) * dr * dr + 4 * dg * dg + (2 + (255 - r) / 256) * db * db);
};
export function colorName(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return "";
  const c = rgb(hex);
  let best = COLOR_NAMES[0], d = Infinity;
  for (const n of COLOR_NAMES) { const x = dist(c, rgb(n[1])); if (x < d) { d = x; best = n; } }
  return best[0];
}
export const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
