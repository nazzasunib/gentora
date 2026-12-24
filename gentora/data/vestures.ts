/**
 * Vesture's own range, photographed for the Vesture's Facebook page.
 * Photos live in public/products/vs. Prices are starting prices set at launch; change them in the admin.
 */
import type { Product } from "@/lib/types";

const ph = (name: string, n: number) => Array.from({ length: n }, (_, i) => `/products/vs/${name}-${i + 1}.webp`);
const ld = { label: "Brand", value: "Vesture’s" };

export const vestures: Product[] = [
  {
    id: "vs-01", slug: "vestures-top-handle-briefcase-brown", name: "Executive Top-Handle Briefcase, Brown", category: "business", price: 6500, badge: "New Arrival", isNew: true, isBestSeller: true, stock: 10,
    images: ph("tophandle", 1), colors: [{ name: "Brown", hex: "#5a3424" }], rating: 0,
    short: "Structured briefcase with a top handle and detachable strap.",
    description: "A clean, structured briefcase with a rounded top handle, a full zip top and a detachable shoulder strap. Fits a laptop and the day's papers.",
    specs: [ld, { label: "Style", value: "Top-handle briefcase" }, { label: "Carry", value: "Top handle and shoulder strap" }],
  },
  {
    id: "vs-02", slug: "vestures-top-handle-briefcase-black", name: "Executive Top-Handle Briefcase, Black", category: "business", price: 6500, badge: "New Arrival", isNew: true, stock: 10,
    images: ["/products/vs/tophandle-2.webp"], colors: [{ name: "Black", hex: "#17171a" }], rating: 0,
    short: "Structured briefcase with a top handle and detachable strap.",
    description: "A clean, structured briefcase in black with a rounded top handle, a full zip top and a detachable shoulder strap. Fits a laptop and the day's papers.",
    specs: [ld, { label: "Style", value: "Top-handle briefcase" }, { label: "Carry", value: "Top handle and shoulder strap" }],
  },
  {
    id: "vs-03", slug: "vestures-top-handle-briefcase-tan", name: "Executive Top-Handle Briefcase, Tan", category: "business", price: 6500, badge: "New Arrival", isNew: true, stock: 10,
    images: ["/products/vs/tophandle-3.webp"], colors: [{ name: "Tan", hex: "#a8592b" }], rating: 0,
    short: "Structured briefcase with a top handle and detachable strap.",
    description: "A clean, structured briefcase in warm tan with a rounded top handle, a full zip top and a detachable shoulder strap. Fits a laptop and the day's papers.",
    specs: [ld, { label: "Style", value: "Top-handle briefcase" }, { label: "Carry", value: "Top handle and shoulder strap" }],
  },
  {
    id: "vs-04", slug: "vestures-croc-laptop-briefcase-black", name: "Croc-Embossed Laptop Briefcase, Black", category: "business", price: 4800, isBestSeller: true, stock: 10,
    images: ph("croc", 4), colors: [{ name: "Black", hex: "#17171a" }], rating: 0,
    short: "Croc-embossed laptop bag with two handles and a shoulder strap.",
    description: "A sharp black laptop briefcase with a croc-embossed finish, twin handles, a zip top and a detachable shoulder strap. Room inside for a laptop, files and chargers.",
    specs: [ld, { label: "Finish", value: "Croc-embossed" }, { label: "Carry", value: "Twin handles and shoulder strap" }],
  },
  {
    id: "vs-05", slug: "vestures-classic-laptop-briefcase-brown", name: "Classic Laptop Briefcase, Brown", category: "business", price: 4500, isBestSeller: true, stock: 10,
    images: ph("brief", 5), colors: [{ name: "Brown", hex: "#4a2c20" }], rating: 0,
    short: "Everyday laptop briefcase with twin handles.",
    description: "An everyday brown laptop briefcase with twin handles, a zip top, a front pocket and a shoulder strap. Made for the commute and the meeting room.",
    specs: [ld, { label: "Style", value: "Laptop briefcase" }, { label: "Carry", value: "Twin handles and shoulder strap" }],
  },
  {
    id: "vs-06", slug: "vestures-leather-laptop-backpack-brown", name: "Leather Laptop Backpack, Brown", category: "backpacks", price: 5500, badge: "New Arrival", isNew: true, stock: 10,
    images: ph("backpack", 4), colors: [{ name: "Brown", hex: "#5b3b28" }], rating: 0,
    short: "Roomy backpack with a padded laptop section and front pockets.",
    description: "A roomy brown backpack with a padded laptop section, organiser pockets inside and two front pockets. Hands-free for the ride, smart enough for the office.",
    specs: [ld, { label: "Style", value: "Laptop backpack" }, { label: "Carry", value: "Backpack straps and top handle" }],
  },
  {
    id: "vs-07", slug: "vestures-document-pouch-black", name: "Leather Document Pouch, Black", category: "smallgoods", price: 1800, stock: 10,
    images: ph("pouchblack", 7), colors: [{ name: "Black", hex: "#17171a" }], rating: 0,
    short: "Slim zip pouch for a phone, cards, keys and cables.",
    description: "A slim black zip pouch that holds a phone, cards, keys, cables and a passport, and slides into any bag.",
    specs: [ld, { label: "Closure", value: "Zip" }, { label: "Use", value: "Phone, cards, keys, cables" }],
  },
  {
    id: "vs-08", slug: "vestures-document-pouch-brown", name: "Leather Document Pouch, Brown", category: "smallgoods", price: 1800, stock: 10,
    images: ph("pouchbrown", 4), colors: [{ name: "Brown", hex: "#5a3424" }], rating: 0,
    short: "Slim zip pouch for a phone, cards, keys and cables.",
    description: "A slim brown zip pouch that holds a phone, cards, keys, cables and a passport, and slides into any bag.",
    specs: [ld, { label: "Closure", value: "Zip" }, { label: "Use", value: "Phone, cards, keys, cables" }],
  },
  {
    id: "vs-09", slug: "vestures-relaxed-denim-jeans", name: "Relaxed Fit Denim Jeans", category: "pants", price: 2200, badge: "New Arrival", isNew: true, stock: 10,
    images: ["/products/vs/jeans-3.webp", "/products/vs/jeans-2.webp", "/products/vs/jeans-5.webp"], colors: [{ name: "Light Blue", hex: "#9dbbd6" }], rating: 0,
    sizes: ["30", "32", "34", "36", "38"],
    short: "Light-wash denim with a relaxed, straight leg.",
    description: "Light-wash cotton denim with a relaxed, straight leg. Easy with a white shirt on Fridays and weekends.",
    specs: [ld, { label: "Fabric", value: "Cotton denim" }, { label: "Fit", value: "Relaxed, straight leg" }],
  },
];

/** Lifestyle photos from the Vesture's page. */
export const VS = {
  suitTie: "/products/vs/life-1.webp",
  navySuit: "/products/vs/life-4.webp",
  yellowTie: "/products/vs/life-5.webp",
  pinstripe: "/products/vs/life-6.webp",
  flatlay: "/products/vs/life-3.webp",
} as const;
