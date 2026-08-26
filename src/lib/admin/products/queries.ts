import { createClient } from "@/lib/supabase/server";
import type { StockStatus } from "@/lib/catalog/types";
import type {
  AdminCategory,
  AdminImage,
  AdminProductDetail,
  AdminProductFilters,
  AdminProductListItem,
  AdminVariant,
} from "./types";

/**
 * All admin catalog reads go through here, mirroring src/lib/catalog —
 * except these run under the authenticated owner's session (via
 * createClient(), never the service-role client) so the same
 * `is_active or public.is_owner()` RLS policies (0003) that hide inactive
 * rows from a shopper simply let an owner see everything instead. No
 * bypass, no service-role key involved.
 */

const ADMIN_PRODUCT_SELECT = `
  id, sku, slug, name, description, fabric, work, occasion, care_instructions,
  price, mrp, made_to_order, is_active, is_featured, is_new_arrival, is_bestseller,
  meta_title, meta_description, updated_at,
  categories!inner ( id, slug, name ),
  product_variants (
    id, sku, size, color, is_active,
    inventory ( available, reserved, sold, low_stock_threshold )
  ),
  product_images ( id, storage_path, alt_text, sort_order )
`;

type RawInventory = {
  available: number;
  reserved: number;
  sold: number;
  low_stock_threshold: number;
} | null;
type RawVariant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  is_active: boolean;
  inventory: RawInventory | RawInventory[] | null;
};
type RawImage = {
  id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
};
type RawCategory = { id: string; slug: string; name: string };
type RawProduct = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  fabric: string | null;
  work: string | null;
  occasion: string | null;
  care_instructions: string | null;
  price: number;
  mrp: number;
  made_to_order: boolean;
  is_active: boolean;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  meta_title: string | null;
  meta_description: string | null;
  updated_at: string;
  categories: RawCategory | RawCategory[];
  product_variants: RawVariant[] | null;
  product_images: RawImage[] | null;
};

function toPublicImageUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return "";
  return `${base}/storage/v1/object/public/product-images/${storagePath}`;
}

function variantStockStatus(inv: RawInventory): StockStatus {
  if (!inv || inv.available <= 0) return "out_of_stock";
  if (inv.available <= inv.low_stock_threshold) return "low_stock";
  return "in_stock";
}

function aggregateStockStatus(variants: AdminVariant[]): StockStatus {
  const active = variants.filter((v) => v.isActive);
  if (active.length === 0) return "out_of_stock";
  if (active.every((v) => v.stockStatus === "out_of_stock")) return "out_of_stock";
  if (active.some((v) => v.stockStatus === "in_stock")) return "in_stock";
  return "low_stock";
}

function mapVariants(raw: RawVariant[] | null): AdminVariant[] {
  return (raw ?? []).map((v) => {
    const inv = Array.isArray(v.inventory) ? v.inventory[0] ?? null : v.inventory;
    return {
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      isActive: v.is_active,
      available: inv?.available ?? 0,
      reserved: inv?.reserved ?? 0,
      sold: inv?.sold ?? 0,
      lowStockThreshold: inv?.low_stock_threshold ?? 3,
      stockStatus: variantStockStatus(inv),
    };
  });
}

function mapImages(raw: RawImage[] | null): AdminImage[] {
  return (raw ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      storagePath: img.storage_path,
      url: toPublicImageUrl(img.storage_path),
      altText: img.alt_text,
      sortOrder: img.sort_order,
    }));
}

function mapListItem(row: RawProduct): AdminProductListItem {
  const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const variants = mapVariants(row.product_variants);
  const images = mapImages(row.product_images);

  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    slug: row.slug,
    categoryId: category?.id ?? "",
    categoryName: category?.name ?? "Uncategorized",
    categorySlug: category?.slug ?? "",
    price: Number(row.price),
    mrp: Number(row.mrp),
    isActive: row.is_active,
    totalAvailable: variants.reduce((sum, v) => sum + v.available, 0),
    stockStatus: aggregateStockStatus(variants),
    updatedAt: row.updated_at,
    primaryImageUrl: images[0]?.url ?? null,
  };
}

function mapDetail(row: RawProduct): AdminProductDetail {
  const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    slug: row.slug,
    description: row.description,
    categoryId: category?.id ?? "",
    fabric: row.fabric,
    work: row.work,
    occasion: row.occasion,
    careInstructions: row.care_instructions,
    mrp: Number(row.mrp),
    price: Number(row.price),
    madeToOrder: row.made_to_order,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    isBestseller: row.is_bestseller,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    updatedAt: row.updated_at,
    variants: mapVariants(row.product_variants),
    images: mapImages(row.product_images),
  };
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

/** Full list + facets. The demo-scale catalog this admin manages (dozens,
 *  not tens of thousands of SKUs) makes filtering/sorting/paging in
 *  memory after one query simpler and just as correct as pushing every
 *  facet into SQL — see product_filters.tsx for the equivalent tradeoff
 *  on the storefront side, which does the same for size/color. */
export async function getAdminProducts(
  filters: AdminProductFilters = {}
): Promise<{ items: AdminProductListItem[]; total: number }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .order("updated_at", { ascending: false });

  if (error || !data) return { items: [], total: 0 };

  let items = (data as unknown as RawProduct[]).map(mapListItem);

  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }
  if (filters.categorySlug) {
    items = items.filter((p) => p.categorySlug === filters.categorySlug);
  }
  if (filters.status === "active") {
    items = items.filter((p) => p.isActive);
  } else if (filters.status === "inactive") {
    items = items.filter((p) => !p.isActive);
  }
  if (filters.stock && filters.stock !== "all") {
    items = items.filter((p) => p.stockStatus === filters.stock);
  }

  switch (filters.sort) {
    case "updated_asc":
      items = items.slice().sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
      break;
    case "name_asc":
      items = items.slice().sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name_desc":
      items = items.slice().sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "price_asc":
      items = items.slice().sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      items = items.slice().sort((a, b) => b.price - a.price);
      break;
    case "stock_asc":
      items = items.slice().sort((a, b) => a.totalAvailable - b.totalAvailable);
      break;
    case "updated_desc":
    default:
      // already sorted by the query
      break;
  }

  const total = items.length;
  const pageSize = filters.pageSize ?? 20;
  const page = filters.page ?? 1;
  const start = (page - 1) * pageSize;
  items = items.slice(start, start + pageSize);

  return { items, total };
}

export async function getAdminProductById(
  id: string
): Promise<AdminProductDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapDetail(data as unknown as RawProduct);
}

export async function isSkuTaken(sku: string, excludeProductId?: string): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase.from("products").select("id").eq("sku", sku).limit(1);
  if (excludeProductId) query = query.neq("id", excludeProductId);
  const { data } = await query;
  return Boolean(data && data.length > 0);
}

export async function isSlugTaken(slug: string, excludeProductId?: string): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase.from("products").select("id").eq("slug", slug).limit(1);
  if (excludeProductId) query = query.neq("id", excludeProductId);
  const { data } = await query;
  return Boolean(data && data.length > 0);
}

export async function isVariantSkuTaken(sku: string, excludeVariantId?: string): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase.from("product_variants").select("id").eq("sku", sku).limit(1);
  if (excludeVariantId) query = query.neq("id", excludeVariantId);
  const { data } = await query;
  return Boolean(data && data.length > 0);
}
