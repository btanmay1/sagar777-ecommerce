"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateCartQuantityAction(
  cartItemId: string,
  quantity: number
): Promise<{ error?: string }> {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return { error: "Quantity must be between 1 and 10." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { error } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("id", cartItemId)
    .eq("user_id", user.id);

  if (error) return { error: "Could not update quantity. Please try again." };

  revalidatePath("/cart");
  return {};
}

export async function removeCartItemAction(cartItemId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("user_id", user.id);

  if (error) return { error: "Could not remove this item. Please try again." };

  revalidatePath("/cart");
  return {};
}
