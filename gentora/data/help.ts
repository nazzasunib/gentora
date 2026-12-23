import { SITE } from "@/lib/utils";

export const HELP_PAGES: Record<string, { title: string; intro: string; sections: { h: string; p: string[]; id?: string }[] }> = {
  contact: {
    title: "Contact Us",
    intro: "Our style advisors are happy to help with sizing, orders and styling advice.",
    sections: [
      { h: "Customer care", p: [SITE.contact.email && `Email: ${SITE.contact.email}`, SITE.contact.phone && `Phone: ${SITE.contact.phone}`, `Hours: ${SITE.contact.hours}`, "We call you on the number you give at checkout to confirm every order."].filter(Boolean) },
      ...(SITE.contact.address ? [{ h: "Visit", p: [SITE.contact.address] }] : []),
    ],
  },
  shipping: {
    title: "Shipping Information",
    intro: "Delivery across Bangladesh, carefully packed.",
    sections: [
      { h: "Delivery times", p: ["Inside Dhaka: 1–3 working days.", "Outside Dhaka: 3–5 working days."] },
      { h: "Delivery charges", p: [`Complimentary delivery on orders over ৳${SITE.freeShippingThreshold.toLocaleString()}.`, `Otherwise a flat ৳${SITE.shippingFee} delivery fee applies.`] },
    ],
  },
  returns: {
    title: "Return Policy",
    intro: "Not quite right? We'll make it easy.",
    sections: [
      { h: "7-day returns", p: ["Unworn items with original tags and packaging can be returned within 7 days of delivery.", "Watches must be returned with protective film intact."] },
      { h: "Exchanges", p: ["Size exchanges on shirts and trousers are free of charge, subject to availability."] },
    ],
  },
  faq: {
    title: "FAQs",
    intro: "Answers to the questions we hear most.",
    sections: [
      { h: "How do I find my size?", id: "sizing", p: ["Shirts: S (38), M (39–40), L (41–42), XL (43–44), XXL (45–46) collar in cm.", "Trousers and belts: choose your waist size in inches. For belts, go one size up from your trouser waist."] },
      { h: "Is my cart saved?", p: ["Yes — your cart and wishlist are saved in this browser automatically."] },
      { h: "Can I pay online?", p: ["Not yet. We accept Cash on Delivery: you pay when your order arrives."] },
      { h: "How should I care for leather?", p: ["Keep leather away from direct heat, wipe with a soft dry cloth and condition every few months."] },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "What we keep, and why.",
    sections: [
      { h: "Your order", p: ["When you place an order we store your name, email, phone number, delivery address and the items you ordered. We use them only to confirm, deliver and support that order."] },
      { h: "On your device", p: ["Your cart and wishlist are saved in your own browser."] },
      { h: "Payments", p: ["We accept Cash on Delivery and do not collect card or mobile banking details."] },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro: "The basics of ordering from Vesture’s.",
    sections: [
      { h: "Orders", p: ["An order is confirmed once we have reached you by phone. Items are subject to availability."] },
      { h: "Prices", p: ["Prices are in Bangladeshi taka (৳). The delivery charge is shown at checkout before you place the order."] },
      { h: "Returns", p: ["Unworn items can be returned within 7 days of delivery. See the Return Policy."] },
      { h: "Imagery", p: ["Lifestyle photography is sourced from Unsplash under the Unsplash License."] },
    ],
  },
};
