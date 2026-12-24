"use client";

import React, { createContext, useContext } from "react";
import { Product } from "@/types";

// The live product the server read for this page, so the first HTML already carries
// today's price and text instead of the built-in catalogue's.
const SeedContext = createContext<Product | null>(null);

export function ProductSeed({ product, children }: { product: Product | null; children: React.ReactNode }) {
  return <SeedContext.Provider value={product}>{children}</SeedContext.Provider>;
}

export const useProductSeed = () => useContext(SeedContext);
