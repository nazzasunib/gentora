import { clsx, type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const formatBDT = (n: number) => `৳${n.toLocaleString("en-US")}`;

export const discountPct = (price: number, compareAt?: number) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

export const SITE = {
  name: "Vesture’s",
  tagline: "Dress Sharp. Lead with Confidence.",
  description:
    "Vesture’s — premium men's formal shirts, trousers, leather belts, wristwatches and office bags for the modern professional.",
  url: "https://vestures.online",
  // Shown in the footer and on the contact page. Leave a field empty to hide it.
  contact: {
    email: "",
    phone: "",
    address: "",
    hours: "Sat–Thu · 10:00–20:00",
  },
  social: { facebook: "", instagram: "" },
  freeShippingThreshold: 5000,
  shippingFee: 120,
};
