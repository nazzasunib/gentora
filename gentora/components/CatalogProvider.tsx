"use client";

import { useRef } from "react";
import { setCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/types";

/** Registers the database catalogue for client components (runs before children render). */
export default function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const done = useRef<Product[] | null>(null);
  if (done.current !== products) {
    setCatalog(products);
    done.current = products;
  }
  return <>{children}</>;
}
