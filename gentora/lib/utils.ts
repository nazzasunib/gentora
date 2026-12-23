import { clsx, type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const formatBDT = (n: number) => `৳${n.toLocaleString("en-US")}`;

export const discountPct = (price: number, compareAt?: number) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

export const SITE = {
  name: "Vesture’s",
  tagline: "Dress Sharp. Lead with Confidence.",
  description:
    "Vesture’s — premium office bags, briefcases and laptop bags, with men's formal shirts, trousers, belts and watches. Cash on Delivery across Bangladesh.",
  url: "https://vestures.online",
  // Shown in the footer and on the contact page. Leave a field empty to hide it.
  contact: {
    email: "",
    phone: "+880 1746-185052",
    whatsapp: "8801746185052",
    address: "North Baridhara, Gulshan 2, Dhaka 1212, Bangladesh",
    hours: "Sat–Thu · 10:00–20:00",
  },
  social: { facebook: "https://www.facebook.com/share/19XJB9tAqb/", instagram: "" },
  freeShippingThreshold: 5000,
  shippingFee: 120,
};
