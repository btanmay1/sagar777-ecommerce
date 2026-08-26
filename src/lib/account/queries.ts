import { createClient } from "@/lib/supabase/server";
import {
  PRODUCT_SELECT,
  mapProduct,
  variantStockStatus,
  toPublicImageUrl,
  type RawProduct,
} from "@/lib/catalog/queries";
import type { AccountAddress, CartLine, WishlistEntry } from "@/lib/account/types";

/**
 * Every query below relies on RLS (`*_owner_self` policies, migration
 * 0005) to scope rows to the caller — passing `userId` is a defense-in-
 * depth `.eq()` on top of that, not the actual security boundary.
 */

export async function getWishlistEntries(userId: string): Promise<WishlistEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wishlist")
    .select(`id, created_at, products!inner ( ${PRODUCT_SELECT} )`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data
    .map((row) => {
      const raw = Array.isArray(row.products) ? row.products[0] : row.products;
      if (!raw) return null;
      return {
        wishlistId: row.id as string,
        addedAt: row.created_at as string,
        product: mapProduct(raw as unknown as RawProduct),
      };
    })
    .filter((entry): entry is WishlistEntry => entry !== null);
}

export async function getWishlistCount(userId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("wishlist")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

const CART_SELECT = `
  id, quantity,
  product_variants!inner (
    id, size, color, is_active,
    inventory ( available, low_stock_threshold ),
    products!inner (
      id, slug, name, price, mrp,
      product_images ( storage_path, alt_text, sort_order )
    )
  )
`;

type RawCartInventory = { available: number; low_stock_threshold: number } | null;
type RawCartProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  product_images: { storage_path: string; alt_text: string | null; sort_order: number }[] | null;
};
type RawCartVariant = {
  id: string;
  size: string | null;
  color: string | null;
  is_active: boolean;
  inventory: RawCartInventory | RawCartInventory[] | null;
  products: RawCartProduct | RawCartProduct[];
};
type RawCartRow = {
  id: string;
  quantity: number;
  product_variants: RawCartVariant | RawCartVariant[];
};

export async function getCartLines(userId: string): Promise<CartLine[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select(CART_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  return (data as unknown as RawCartRow[])
    .map((row) => {
      const variant = Array.isArray(row.product_variants)
        ? row.product_variants[0]
        : row.product_variants;
      if (!variant) return null;
      const product = Array.isArray(variant.products) ? variant.products[0] : variant.products;
      if (!product) return null;

      const inv = Array.isArray(variant.inventory) ? variant.inventory[0] : variant.inventory;
      const images = [...(product.product_images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      );

      const line: CartLine = {
        cartItemId: row.id,
        variantId: variant.id,
        quantity: row.quantity,
        size: variant.size,
        color: variant.color,
        variantActive: variant.is_active,
        available: inv?.available ?? 0,
        stockStatus: variantStockStatus(inv),
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: images[0] ? toPublicImageUrl(images[0].storage_path) : undefined,
        price: product.price,
        mrp: product.mrp,
      };
      return line;
    })
    .filter((line): line is CartLine => line !== null);
}

export async function getAddresses(userId: string): Promise<AccountAddress[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select("id, full_name, phone, line1, line2, city, state, pincode, is_default")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    line1: row.line1,
    line2: row.line2,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    isDefault: row.is_default,
  }));
}

export async function getAddressCount(userId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("addresses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

/**
 * Find the best variant to add when a wishlist item is "moved to bag"
 * without the customer explicitly picking size/color — e.g. a product
 * with a single variant, or exactly one in-stock option.
 * Returns null when the customer needs to choose on the product page
 * (multiple in-stock variants), or when nothing is purchasable.
 */
export async function findAutoAddVariant(productId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_variants")
    .select("id, is_active, inventory ( available )")
    .eq("product_id", productId)
    .eq("is_active", true);

  if (!data) return null;
  const inStock = data.filter((v) => {
    const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
    return (inv?.available ?? 0) > 0;
  });

  return inStock.length === 1 ? inStock[0].id : null;
}
