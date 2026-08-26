import type { StockStatus } from "@/lib/catalog/types";

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
}


export interface AdminVariant {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  isActive: boolean;
  available: number;
  reserved: number;
  sold: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
}

export interface AdminImage {
  id: string;
  storagePath: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

export interface AdminProductListItem {
  id: string;
  name: string;
  sku: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  price: number;
  mrp: number;
  isActive: boolean;
  totalAvailable: number;
  stockStatus: StockStatus;
  updatedAt: string;
  primaryImageUrl: string | null;
}

export interface AdminProductDetail {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description: string | null;
  categoryId: string;
  fabric: string | null;
  work: string | null;
  occasion: string | null;
  careInstructions: string | null;
  mrp: number;
  price: number;
  madeToOrder: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  updatedAt: string;
  variants: AdminVariant[];
  images: AdminImage[];
}

export type StatusFilter = "all" | "active" | "inactive";
export type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";
export type AdminSort =
  | "updated_desc"
  | "updated_asc"
  | "name_asc"
  | "name_desc"
  | "price_asc"
  | "price_desc"
  | "stock_asc";

export interface AdminProductFilters {
  search?: string;
  categorySlug?: string;
  status?: StatusFilter;
  stock?: StockFilter;
  sort?: AdminSort;
  page?: number;
  pageSize?: number;
}
