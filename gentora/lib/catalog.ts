/**
 * The live product catalogue, shared by client components.
 * The root layout loads products from the database and hands them to <CatalogProvider>,
 * which registers them here before any child renders. Until then the starter catalogue is used.
 */
import { products as seed } from "@/data/products";
import type { Product } from "@/lib/types";

let current: Product[] = seed;

export const setCatalog = (list: Product[]) => { current = list; };
export const allProducts = () => current;
export const getProduct = (slug: string) => current.find((p) => p.slug === slug);
export const getProductById = (id: string) => current.find((p) => p.id === id);
export const newArrivals = () => current.filter((p) => p.isNew);
export const bestSellers = () => current.filter((p) => p.isBestSeller);
