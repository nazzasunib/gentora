export type BagCategoryId = "business" | "backpacks" | "totes" | "handbags" | "slings" | "travel" | "smallgoods";
/** "bags" is the category of the earlier sample bags; it only exists for rows already in a database. */
export type CategoryId = BagCategoryId | "shirts" | "pants" | "belts" | "watches" | "bags";

export interface ColorOption {
  name: string;
  hex: string;
  /** Pieces in stock in this colour (when set, the product's stock is the total of its colours). */
  stock?: number;
  /** Photos of this colour, shown when the customer picks it. */
  images?: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  price: number;
  compareAt?: number;
  badge?: "New Arrival" | "Sale" | "Best Seller";
  isNew?: boolean;
  isBestSeller?: boolean;
  images: string[];
  colors: ColorOption[];
  sizes?: string[];
  short: string;
  description: string;
  specs: { label: string; value: string }[];
  rating: number;
  stock?: number;
  active?: boolean;
  /** Buying price (৳). Admin only: never sent to the storefront. */
  cost?: number;
}

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  description: string;
  image: string;
  group: "bags" | "apparel" | "accessories";
}

export interface CartItem {
  key: string; // productId|size|color
  productId: string;
  size?: string;
  color?: string;
  qty: number;
}

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderLine {
  productId: string;
  name: string;
  price: number;
  qty: number;
  size?: string;
  color?: string;
  image?: string;
  /** Buying price per unit when the order was placed (admin only). */
  cost?: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  customer: { name: string; email: string; phone: string; address: string; city: string; area: string; postcode?: string; notes?: string };
  payment: string;
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  note?: string | null;
  createdAt: string;
}
