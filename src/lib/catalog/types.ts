/**
 * Normalized shapes the UI works with, decoupled from Supabase's raw
 * nested-select response shape. src/lib/catalog/queries.ts maps database
 * rows into these; nothing outside that file should touch the raw shape.
 */

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface CatalogVariant {
  id: string;
  size: string | null;
  color: string | null;
  available: number;
  stockStatus: StockStatus;
}

export interface CatalogImage {
  storagePath: string;
  url: string;
  altText: string | null;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  fabric: string | null;
  work: string | null;
  careInstructions: string | null;
  price: number;
  mrp: number;
  madeToOrder: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  categorySlug: string;
  categoryName: string;
  images: CatalogImage[];
  variants: CatalogVariant[];
  /** Aggregate across all active variants — worst case wins for display. */
  stockStatus: StockStatus;
}

export interface CatalogCategory {
  slug: string;
  name: string;
  description: string | null;
}

export type SortOption =
  | "featured"
  | "newest"
  | "price_asc"
  | "price_desc"
  | "bestselling";

export interface ProductFilters {
  categorySlug?: string;
  sort?: SortOption;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  fabric?: string;
  work?: string;
  /** When true, excludes products whose aggregate stock is out_of_stock. */
  inStockOnly?: boolean;
  search?: string;
}
