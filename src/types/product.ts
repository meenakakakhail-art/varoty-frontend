/**
 * VAROTY — Product Types
 * Centralized product type definitions. The canonical source is currently
 * `src/lib/products.ts` — this file re-exports and extends those types so
 * that other modules can import from `@/types/product` without touching lib.
 */

export type Size = {
  ml: number;
  price: number;
  soldOut?: boolean;
};

export type FragranceNotes = {
  top: string[];
  heart: string[];
  base: string[];
};

export type ProductCategory = "Fragrance" | "Collection" | "Limited";
export type ProductGender = "men" | "women" | "unisex";
export type ProductStatus = "active" | "draft" | "archived";

export type Product = {
  id?: string;
  slug: string;
  name: string;
  family: string;
  category: ProductCategory;
  gender: ProductGender;
  concentration: string;
  tagline: string;
  description: string;
  story: string;
  ingredients?: string;
  howToWear: string;
  price: number;
  compareAt?: number;
  /** Cost price (COGS) — used for profitability calculations */
  cost_price?: number | null;
  image: string;
  gallery?: string[];
  sizes: Size[];
  notes: FragranceNotes;
  bestSeller?: boolean;
  newArrival?: boolean;
  soldOut?: boolean;
  stock?: number;
  status?: ProductStatus;
};

/** Lightweight product card representation (list views) */
export type ProductSummary = Pick<
  Product,
  "id" | "slug" | "name" | "family" | "category" | "gender" | "price" | "image" | "status" | "stock"
>;

/** Product with calculated profitability metrics */
export type ProductWithProfitability = Product & {
  cost_price: number;
  gross_profit_per_unit: number;
  gross_margin_pct: number;
  total_units_sold: number;
  total_revenue: number;
  total_cogs: number;
  total_gross_profit: number;
};
