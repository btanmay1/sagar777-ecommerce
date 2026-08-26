import type { CatalogProduct } from "@/lib/catalog/types";

export interface WishlistEntry {
  wishlistId: string;
  addedAt: string;
  product: CatalogProduct;
}

export interface CartLine {
  cartItemId: string;
  variantId: string;
  quantity: number;
  size: string | null;
  color: string | null;
  variantActive: boolean;
  available: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  productId: string;
  slug: string;
  name: string;
  imageUrl?: string;
  price: number;
  mrp: number;
}

export interface AccountAddress {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export const FREE_SHIPPING_THRESHOLD = 2999;
export const FLAT_SHIPPING_FEE = 149;
