"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { findAutoAddVariant } from "@/lib/account/queries";

/**
 * Adds/removes a product from the signed-in customer's wishlist.
 *
 * Browsing and wishlisting never require an account (per product spec
 * §8) — product cards keep working with local-only state for signed-out
 * visitors. This action is only reachable once someone is signed in, so
 * the "not authenticated" branch here is a defensive fallback, not the
 * primary gate; the calling component decides whether to call it at all.
 */
export async function toggleWishlistAction(
  productId: string
): Promise<{ authenticated: boolean; wishlisted: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authenticated: false, wishlisted: false };
  }

  const { data: existing } = await supabase
    .from("wishlist")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlist").delete().eq("id", existing.id);
    revalidatePath("/account/wishlist");
    return { authenticated: true, wishlisted: false };
  }

  await supabase.from("wishlist").insert({ user_id: user.id, product_id: productId });
  revalidatePath("/account/wishlist");
  return { authenticated: true, wishlisted: true };
}

export async function removeFromWishlistAction(
  wishlistId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  // RLS already scopes this to the caller's own rows; the explicit
  // .eq("user_id", ...) is defense in depth, matching the rest of the
  // codebase's style.
  const { error } = await supabase
    .from("wishlist")
    .delete()
    .eq("id", wishlistId)
    .eq("user_id", user.id);

  if (error) return { error: "Could not remove this item. Please try again." };

  revalidatePath("/account/wishlist");
  return {};
}

export async function moveToBagAction(
  wishlistId: string,
  productId: string
): Promise<{ error?: string; needsSelection?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const variantId = await findAutoAddVariant(productId);
  if (!variantId) {
    return { needsSelection: true };
  }

  const { data: existingCartRow } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("user_id", user.id)
    .eq("variant_id", variantId)
    .maybeSingle();

  if (existingCartRow) {
    await supabase
      .from("cart_items")
      .update({ quantity: existingCartRow.quantity + 1 })
      .eq("id", existingCartRow.id);
  } else {
    await supabase
      .from("cart_items")
      .insert({ user_id: user.id, variant_id: variantId, quantity: 1 });
  }

  await supabase.from("wishlist").delete().eq("id", wishlistId).eq("user_id", user.id);

  revalidatePath("/account/wishlist");
  revalidatePath("/cart");
  return {};
}
