import { IMG, LD, WEAR } from "./images";
import { leatherdot } from "./leatherdot";
import { vestures } from "./vestures";
import type { Category, CategoryId, Product } from "@/lib/types";

/* All prices are demo prices in BDT (৳) and can be edited freely. */

const SHIRT_SIZES = ["S", "M", "L", "XL", "XXL"];
const PANT_SIZES = ["30", "32", "34", "36", "38"];
const BELT_SIZES = ["32", "34", "36", "38", "40"];

export const categories: Category[] = [
  {
    id: "business",
    name: "Business Bags",
    short: "Business",
    description: "Laptop bags, briefs and messengers for the working day.",
    image: LD.business,
    group: "bags",
  },
  {
    id: "backpacks",
    name: "Backpacks",
    short: "Backpacks",
    description: "Leather backpacks for the office, travel and every day.",
    image: LD.backpack,
    group: "bags",
  },
  {
    id: "handbags",
    name: "Handbags",
    short: "Handbags",
    description: "Satchels, compact totes and shoulder bags.",
    image: LD.handbag,
    group: "bags",
  },
  {
    id: "totes",
    name: "Tote Bags",
    short: "Totes",
    description: "Roomy leather totes with a place for everything.",
    image: LD.tote,
    group: "bags",
  },
  {
    id: "slings",
    name: "Sling Bags",
    short: "Slings",
    description: "Small bags that sit close and carry the essentials.",
    image: LD.sling,
    group: "bags",
  },
  {
    id: "travel",
    name: "Travel",
    short: "Travel",
    description: "Duffles and organisers for short trips.",
    image: LD.travel,
    group: "bags",
  },
  {
    id: "smallgoods",
    name: "Leather Goods",
    short: "Leather goods",
    description: "Cardholders and portfolios.",
    image: LD.smallgoods,
    group: "bags",
  },
  {
    id: "shirts",
    name: "Formal Shirts",
    short: "Shirts",
    description: "Crisp cotton poplin and Oxford weaves, cut for a clean silhouette.",
    image: WEAR.blueShirt,
    group: "apparel",
  },
  {
    id: "pants",
    name: "Formal Pants",
    short: "Pants",
    description: "Tailored trousers with a sharp drape from boardroom to evening.",
    image: IMG.pants1,
    group: "apparel",
  },
  {
    id: "belts",
    name: "Leather Belts",
    short: "Belts",
    description: "Full-grain leather with brushed and polished hardware.",
    image: IMG.belt1,
    group: "accessories",
  },
  {
    id: "watches",
    name: "Wrist Watches",
    short: "Watches",
    description: "Considered timepieces with sapphire glass and steel cases.",
    image: IMG.watch2,
    group: "accessories",
  },
];

const formalWear: Product[] = [
  // ---------------- SHIRTS ----------------
  {
    id: "p01",
    slug: "signature-white-formal-shirt",
    name: "Signature White Formal Shirt",
    category: "shirts",
    price: 1850,
    badge: "New Arrival",
    isNew: true,
    isBestSeller: true,
    images: [WEAR.whiteShirt, IMG.shirtWhiteAlt],
    colors: [
      { name: "White", hex: "#F7F7F5" },
      { name: "Light Blue", hex: "#B9CCE0" },
    ],
    sizes: SHIRT_SIZES,
    short: "Two-ply cotton poplin with a semi-spread collar.",
    description:
      "The foundation of every professional wardrobe. Woven from two-ply long-staple cotton poplin with a soft sheen, finished with a semi-spread collar, mother-of-pearl effect buttons and a tailored slim fit that stays sharp from the first meeting to the last.",
    specs: [
      { label: "Fabric", value: "100% two-ply cotton poplin" },
      { label: "Fit", value: "Tailored slim fit" },
      { label: "Collar", value: "Semi-spread, removable stays" },
      { label: "Cuff", value: "Single button, angled" },
      { label: "Care", value: "Machine wash 30°C, iron medium" },
    ],
    rating: 4.8,
  },
  {
    id: "p02",
    slug: "executive-navy-shirt",
    name: "Executive Navy Shirt",
    category: "shirts",
    price: 2100,
    badge: "New Arrival",
    isNew: true,
    images: [WEAR.navyShirt, IMG.shirtNavy],
    colors: [
      { name: "Navy", hex: "#1E2A44" },
      { name: "Charcoal", hex: "#3A3A3C" },
    ],
    sizes: SHIRT_SIZES,
    short: "Deep navy twill with a refined, low-sheen finish.",
    description:
      "A confident alternative to white. Fine cotton twill in a deep navy tone that pairs as easily with charcoal trousers as it does with a grey suit. Cut with a slightly longer tail to stay tucked through the working day.",
    specs: [
      { label: "Fabric", value: "Cotton twill, 120s" },
      { label: "Fit", value: "Tailored slim fit" },
      { label: "Collar", value: "Cutaway" },
      { label: "Cuff", value: "Convertible (button / cufflink)" },
      { label: "Care", value: "Machine wash 30°C" },
    ],
    rating: 4.7,
  },
  {
    id: "p03",
    slug: "midnight-black-dress-shirt",
    name: "Midnight Black Dress Shirt",
    category: "shirts",
    price: 2250,
    compareAt: 2600,
    badge: "Sale",
    isBestSeller: true,
    images: [WEAR.blackShirt, WEAR.blackShirtFull],
    colors: [{ name: "Black", hex: "#111111" }],
    sizes: SHIRT_SIZES,
    short: "Satin-finish cotton for evening and occasion wear.",
    description:
      "From late meetings to formal dinners. A satin-finish cotton that holds its deep black tone wash after wash, with a concealed placket for a cleaner line.",
    specs: [
      { label: "Fabric", value: "Cotton satin" },
      { label: "Fit", value: "Slim fit" },
      { label: "Placket", value: "Concealed" },
      { label: "Care", value: "Wash inside out, 30°C" },
    ],
    rating: 4.6,
  },
  {
    id: "p04",
    slug: "oxford-light-blue-shirt",
    name: "Oxford Light Blue Shirt",
    category: "shirts",
    price: 1950,
    isBestSeller: true,
    badge: "Best Seller",
    images: [WEAR.blueShirt, IMG.shirtBlue],
    colors: [
      { name: "Light Blue", hex: "#B9CCE0" },
      { name: "White", hex: "#F7F7F5" },
    ],
    sizes: SHIRT_SIZES,
    short: "Royal Oxford weave — softer texture, smart finish.",
    description:
      "Royal Oxford cloth gives this shirt a subtle texture and breathable hand-feel. A versatile light blue that works with every shade of suiting.",
    specs: [
      { label: "Fabric", value: "Royal Oxford cotton" },
      { label: "Fit", value: "Regular tailored" },
      { label: "Collar", value: "Classic point" },
      { label: "Care", value: "Machine wash 30°C" },
    ],
    rating: 4.9,
  },

  // ---------------- PANTS ----------------
  {
    id: "p05",
    slug: "classic-slim-fit-trouser",
    name: "Classic Slim Fit Trouser",
    category: "pants",
    price: 2450,
    badge: "New Arrival",
    isNew: true,
    isBestSeller: true,
    images: [WEAR.charcoalClose],
    colors: [
      { name: "Charcoal", hex: "#36383B" },
      { name: "Navy", hex: "#1E2A44" },
      { name: "Black", hex: "#141414" },
    ],
    sizes: PANT_SIZES,
    short: "Flat-front, tapered leg, with a clean pressed crease.",
    description:
      "Our signature office trouser. A wool-touch stretch blend with a flat front, slanted pockets and a tapered leg that finishes cleanly above the shoe.",
    specs: [
      { label: "Fabric", value: "Poly-viscose with 2% stretch" },
      { label: "Fit", value: "Slim, tapered" },
      { label: "Rise", value: "Mid rise" },
      { label: "Waist", value: "Adjustable side tabs" },
      { label: "Care", value: "Dry clean or gentle wash" },
    ],
    rating: 4.8,
  },
  {
    id: "p06",
    slug: "charcoal-wool-blend-trouser",
    name: "Charcoal Wool-Blend Trouser",
    category: "pants",
    price: 2950,
    isBestSeller: true,
    badge: "Best Seller",
    images: [WEAR.charcoalTrouser, WEAR.charcoalClose],
    colors: [
      { name: "Charcoal", hex: "#36383B" },
      { name: "Grey", hex: "#6E6F72" },
    ],
    sizes: PANT_SIZES,
    short: "Fine wool blend with a natural drape.",
    description:
      "A refined wool blend that drapes naturally and resists creasing. Half-lined to the knee for comfort, with a hook-and-bar closure.",
    specs: [
      { label: "Fabric", value: "60% wool, 40% polyester" },
      { label: "Fit", value: "Tailored" },
      { label: "Lining", value: "Half-lined to knee" },
      { label: "Care", value: "Dry clean only" },
    ],
    rating: 4.7,
  },
  {
    id: "p07",
    slug: "navy-pleated-trouser",
    name: "Navy Single-Pleat Trouser",
    category: "pants",
    price: 2750,
    compareAt: 3100,
    badge: "Sale",
    isNew: true,
    images: [WEAR.navyTrouser],
    colors: [{ name: "Navy", hex: "#1E2A44" }],
    sizes: PANT_SIZES,
    short: "A modern single pleat for a relaxed, elegant line.",
    description:
      "A single forward pleat adds room through the thigh while keeping a sharp, contemporary line. Pairs perfectly with the Executive Navy or Signature White shirts.",
    specs: [
      { label: "Fabric", value: "Wool-touch twill" },
      { label: "Fit", value: "Relaxed tapered" },
      { label: "Pleat", value: "Single forward pleat" },
      { label: "Care", value: "Dry clean recommended" },
    ],
    rating: 4.6,
  },
  {
    id: "p08",
    slug: "stone-chino-trouser",
    name: "Stone Smart Chino",
    category: "pants",
    price: 2200,
    images: [IMG.pants1],
    colors: [
      { name: "Stone", hex: "#BFB29A" },
      { name: "Olive", hex: "#5B5B45" },
    ],
    sizes: PANT_SIZES,
    short: "Smart-casual cotton chino for business-casual days.",
    description:
      "For relaxed Fridays and client lunches. Brushed cotton twill with a touch of stretch, finished with a clean front and jetted back pockets.",
    specs: [
      { label: "Fabric", value: "98% cotton, 2% elastane" },
      { label: "Fit", value: "Slim" },
      { label: "Care", value: "Machine wash 30°C" },
    ],
    rating: 4.5,
  },

  // ---------------- BELTS ----------------
  {
    id: "p09",
    slug: "premium-leather-belt",
    name: "Premium Leather Belt",
    category: "belts",
    price: 1250,
    badge: "New Arrival",
    isNew: true,
    isBestSeller: true,
    images: [IMG.belt1, IMG.belt2, IMG.belt5],
    colors: [
      { name: "Cognac", hex: "#7A4A2A" },
      { name: "Black", hex: "#141414" },
      { name: "Tan", hex: "#A87445" },
    ],
    sizes: BELT_SIZES,
    short: "Full-grain leather with a brushed gold-tone buckle.",
    description:
      "Cut from a single strip of vegetable-tanned full-grain leather, hand-edged and burnished. The brushed champagne-tone buckle is a quiet signature of Vesture’s.",
    specs: [
      { label: "Material", value: "Full-grain cowhide leather" },
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Brushed brass, champagne finish" },
      { label: "Edges", value: "Hand-burnished" },
    ],
    rating: 4.8,
  },
  {
    id: "p10",
    slug: "reversible-executive-belt",
    name: "Reversible Executive Belt",
    category: "belts",
    price: 1650,
    isBestSeller: true,
    badge: "Best Seller",
    images: [IMG.belt4, IMG.belt1],
    colors: [{ name: "Black / Brown", hex: "#2A1C14" }],
    sizes: BELT_SIZES,
    short: "Black on one side, brown on the other. One buckle.",
    description:
      "Two belts in one. A rotating polished buckle lets you switch between black and brown in seconds — ideal for travel and busy weeks.",
    specs: [
      { label: "Material", value: "Smooth calf leather" },
      { label: "Width", value: "32 mm" },
      { label: "Buckle", value: "Rotating, polished steel" },
    ],
    rating: 4.7,
  },
  {
    id: "p11",
    slug: "heritage-tan-belt",
    name: "Heritage Tan Belt",
    category: "belts",
    price: 1450,
    images: [IMG.belt3, IMG.belt2],
    colors: [{ name: "Tan", hex: "#A87445" }],
    sizes: BELT_SIZES,
    short: "Warm tan leather that ages beautifully.",
    description:
      "A warm tan leather that develops a rich patina over time. Made for chinos, lighter suiting and weekend wear.",
    specs: [
      { label: "Material", value: "Vegetable-tanned leather" },
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Brushed brass" },
    ],
    rating: 4.6,
  },

  // ---------------- WATCHES ----------------
  {
    id: "p12",
    slug: "heritage-steel-watch",
    name: "Heritage Steel Watch",
    category: "watches",
    price: 4500,
    badge: "New Arrival",
    isNew: true,
    isBestSeller: true,
    images: [IMG.watch4, IMG.watch5, IMG.watch9],
    colors: [
      { name: "Steel / Black Dial", hex: "#9EA3A8" },
      { name: "Gold / Ivory Dial", hex: "#C6A46A" },
    ],
    short: "40 mm steel case, sapphire-coated glass, leather strap.",
    description:
      "Clean proportions and a quiet, confident dial. The 40 mm brushed-steel case sits comfortably under a shirt cuff, while the leather strap softens the look for everyday office wear.",
    specs: [
      { label: "Case", value: "40 mm brushed stainless steel" },
      { label: "Movement", value: "Japanese quartz" },
      { label: "Glass", value: "Sapphire-coated mineral" },
      { label: "Water resistance", value: "5 ATM" },
      { label: "Strap", value: "Genuine leather, 20 mm" },
    ],
    rating: 4.9,
  },
  {
    id: "p13",
    slug: "noir-chronograph",
    name: "Noir Chronograph",
    category: "watches",
    price: 6800,
    compareAt: 7500,
    badge: "Sale",
    isNew: true,
    images: [IMG.watch6, IMG.watch9, IMG.watch8],
    colors: [{ name: "Black", hex: "#1B1B1B" }],
    short: "Black-on-black chronograph with gold accents.",
    description:
      "A statement piece with restraint. Matte black case, sunray black dial and champagne-gold indices — a chronograph that reads as precise rather than loud.",
    specs: [
      { label: "Case", value: "42 mm, black IP steel" },
      { label: "Movement", value: "Quartz chronograph" },
      { label: "Glass", value: "Sapphire-coated mineral" },
      { label: "Water resistance", value: "10 ATM" },
    ],
    rating: 4.8,
  },
  {
    id: "p14",
    slug: "classic-gold-dress-watch",
    name: "Classic Gold Dress Watch",
    category: "watches",
    price: 5200,
    images: [IMG.watch7, IMG.watch8, IMG.watch3],
    colors: [{ name: "Gold / Ivory", hex: "#C6A46A" }],
    short: "Slim gold-tone dress watch with an ivory dial.",
    description:
      "An heirloom-inspired dress watch. Slim 38 mm gold-tone case, ivory dial and dark brown leather strap for formal occasions.",
    specs: [
      { label: "Case", value: "38 mm gold-tone steel" },
      { label: "Movement", value: "Japanese quartz" },
      { label: "Thickness", value: "7.8 mm" },
      { label: "Water resistance", value: "3 ATM" },
    ],
    rating: 4.7,
  },

];

/** Starter catalogue: Vesture’s own range, the LeatherDot bags, then formal wear and accessories. */
export const products: Product[] = [...vestures, ...leatherdot, ...formalWear];

export const CATEGORY_IDS: CategoryId[] = categories.map((c) => c.id);

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getProductById = (id: string) => products.find((p) => p.id === id);
const OLD_BAGS: Category = { id: "bags", name: "Office Bags", short: "Bags", description: "", image: LD.business, group: "bags" };
export const getCategory = (id: string) => categories.find((c) => c.id === id) ?? (id === "bags" ? OLD_BAGS : undefined);
export const newArrivals = products.filter((p) => p.isNew);
export const bestSellers = products.filter((p) => p.isBestSeller);

/** "Shop the look" on the home page. x / y: where the dot sits on the photo, in %. */
export const officeLook = {
  title: "The complete office look",
  image: LD.walk,
  items: [
    { productId: "ld-4448", color: "Burgundy Brown", x: 29, y: 64 },
    { productId: "p04", size: "M", color: "Light Blue", x: 43, y: 12 },
    { productId: "p07", size: "32", color: "Navy", x: 47, y: 78 },
  ],
};

/** The earlier placeholder bags (p15–p34). Importing the current range hides them from the store. */
export const OLD_SAMPLE_BAGS = Array.from({ length: 20 }, (_, i) => `p${15 + i}`);

/** First photos of the previous sample range, used to refresh samples that were imported before. */
export const LEGACY_PHOTOS: Record<string, string> = {
  p01: "photo-1602810318383", p02: "photo-1603252109303", p03: "photo-1598033129183", p04: "photo-1621072156002", p05: "photo-1473966968600", p06: "photo-1594633312681",
  p07: "photo-1624378439575", p08: "photo-1506629082955",
};
