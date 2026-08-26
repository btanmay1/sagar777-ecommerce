import { createClient } from "@/lib/supabase/server";
import type {
  CatalogCategory,
  CatalogImage,
  CatalogProduct,
  CatalogVariant,
  ProductFilters,
  StockStatus,
} from "./types";

/**
 * All product/category reads go through here. Every query below relies on
 * the public-read RLS policies from migration 0003/0004 (is_active or
 * public.is_owner()) — never the service-role client, so an anonymous
 * visitor sees exactly what the database is willing to show them.
 */

export const PRODUCT_SELECT = `
  id, sku, slug, name, description, fabric, work, care_instructions,
  price, mrp, made_to_order, is_featured, is_new_arrival, is_bestseller,
  categories!inner ( slug, name ),
  product_variants (
    id, size, color, is_active,
    inventory ( available, low_stock_threshold )
  ),
  product_images ( storage_path, alt_text, sort_order )
`;

export type RawInventory = { available: number; low_stock_threshold: number } | null;
export type RawVariant = {
  id: string;
  size: string | null;
  color: string | null;
  is_active: boolean;
  inventory: RawInventory | RawInventory[] | null;
};
export type RawImage = { storage_path: string; alt_text: string | null; sort_order: number };
export type RawCategory = { slug: string; name: string };
export type RawProduct = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  fabric: string | null;
  work: string | null;
  care_instructions: string | null;
  price: number;
  mrp: number;
  made_to_order: boolean;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  categories: RawCategory | RawCategory[];
  product_variants: RawVariant[] | null;
  product_images: RawImage[] | null;
};

export function variantStockStatus(inv: RawInventory): StockStatus {
  if (!inv || inv.available <= 0) return "out_of_stock";
  if (inv.available <= inv.low_stock_threshold) return "low_stock";
  return "in_stock";
}

export function aggregateStockStatus(variants: CatalogVariant[]): StockStatus {
  if (variants.length === 0) return "out_of_stock";
  if (variants.every((v) => v.stockStatus === "out_of_stock")) return "out_of_stock";
  if (variants.some((v) => v.stockStatus === "in_stock")) return "in_stock";
  return "low_stock";
}

export function toPublicImageUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return "";
  return `${base}/storage/v1/object/public/product-images/${storagePath}`;
}

export function mapProduct(row: RawProduct): CatalogProduct {
  const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;

  const variants: CatalogVariant[] = (row.product_variants ?? [])
    .filter((v) => v.is_active)
    .map((v) => {
      const inv = Array.isArray(v.inventory) ? v.inventory[0] ?? null : v.inventory;
      return {
        id: v.id,
        size: v.size,
        color: v.color,
        available: inv?.available ?? 0,
        stockStatus: variantStockStatus(inv),
      };
    });

  const images: CatalogImage[] = (row.product_images ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      storagePath: img.storage_path,
      url: toPublicImageUrl(img.storage_path),
      altText: img.alt_text,
    }));

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    description: row.description,
    fabric: row.fabric,
    work: row.work,
    careInstructions: row.care_instructions,
    price: Number(row.price),
    mrp: Number(row.mrp),
    madeToOrder: row.made_to_order,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    isBestseller: row.is_bestseller,
    categorySlug: category?.slug ?? "",
    categoryName: category?.name ?? "",
    images,
    variants,
    stockStatus: aggregateStockStatus(variants),
  };
}

export async function getCategories(): Promise<CatalogCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, description")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function getCategoryBySlug(
  slug: string
): Promise<CatalogCategory | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("slug, name, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data ?? null;
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<CatalogProduct[]> {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true);

  if (filters.categorySlug) {
    query = query.eq("categories.slug", filters.categorySlug);
  }
  if (typeof filters.minPrice === "number") {
    query = query.gte("price", filters.minPrice);
  }
  if (typeof filters.maxPrice === "number") {
    query = query.lte("price", filters.maxPrice);
  }
  if (filters.fabric) {
    query = query.ilike("fabric", `%${filters.fabric}%`);
  }
  if (filters.work) {
    query = query.ilike("work", `%${filters.work}%`);
  }
  if (filters.search) {
    const q = filters.search.replace(/[%_]/g, "");
    query = query.or(
      `name.ilike.%${q}%,sku.ilike.%${q}%,fabric.ilike.%${q}%,work.ilike.%${q}%`
    );
  }

  switch (filters.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "bestselling":
      query = query.order("is_bestseller", { ascending: false });
      break;
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "featured":
    default:
      query = query
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      break;
  }

  const { data, error } = await query;
  if (error || !data) return [];

  let products = (data as unknown as RawProduct[]).map(mapProduct);

  // size/color filter on the variant level — applied after mapping since
  // it depends on the joined, deduplicated variant list.
  if (filters.size) {
    products = products.filter((p) =>
      p.variants.some((v) => v.size === filters.size)
    );
  }
  if (filters.color) {
    products = products.filter((p) =>
      p.variants.some((v) => v.color === filters.color)
    );
  }
  if (filters.inStockOnly) {
    products = products.filter((p) => p.stockStatus !== "out_of_stock");
  }

  return products;
}

export async function getProductBySlug(
  slug: string
): Promise<CatalogProduct | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return mapProduct(data as unknown as RawProduct);
}

export async function getRelatedProducts(
  product: CatalogProduct,
  limit = 4
): Promise<CatalogProduct[]> {
  const all = await getProducts({ categorySlug: product.categorySlug });
  return all.filter((p) => p.id !== product.id).slice(0, limit);
}
