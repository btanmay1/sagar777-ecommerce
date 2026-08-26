"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { error?: string; success?: boolean };

/**
 * Defense in depth, same reasoning as src/app/admin/layout.tsx: every RPC
 * called below already re-checks `is_owner()` for itself inside the
 * database function (that's the real boundary), but failing fast here
 * with a clear message means a stripped session doesn't fall through to a
 * raw Postgres error string in the UI.
 */
async function requireOwner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase: null, error: "Not signed in." } as const;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "owner") {
    return { supabase: null, error: "Owner access required." } as const;
  }

  return { supabase, error: null } as const;
}

function messageFor(error: { message: string } | null): string {
  if (!error) return "Something went wrong. Please try again.";
  // Postgres RAISE EXCEPTION text from our functions is already
  // human-readable (see 0009/0011/0012) — surface it as-is.
  return error.message;
}

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

export async function adjustStockAction(
  variantId: string,
  action: "ADD" | "REMOVE" | "ADJUST",
  quantity: number,
  note: string
): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { error } = await supabase.rpc("owner_adjust_stock", {
    p_variant_id: variantId,
    p_action: action,
    p_quantity: quantity,
    p_note: note || null,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/inventory");
  revalidatePath("/admin");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function acceptOrderAction(orderId: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const upiId = process.env.NEXT_PUBLIC_UPI_ID;
  if (!upiId) {
    return { error: "NEXT_PUBLIC_UPI_ID is not configured — cannot issue payment instructions." };
  }

  const { error } = await supabase.rpc("accept_order", {
    p_order_id: orderId,
    p_upi_id: upiId,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { success: true };
}

export async function rejectOrderAction(orderId: string, reason: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  if (!reason.trim()) return { error: "A reason is required to reject an order request." };

  const { error } = await supabase.rpc("reject_order", {
    p_order_id: orderId,
    p_reason: reason,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { success: true };
}

export async function cancelOrderAction(orderId: string, reason: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  if (!reason.trim()) return { error: "A reason is required to cancel an order." };

  const { error } = await supabase.rpc("cancel_order", {
    p_order_id: orderId,
    p_reason: reason,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { success: true };
}

export async function markOrderPackedAction(orderId: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { error } = await supabase.rpc("mark_order_packed", { p_order_id: orderId });
  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function markOrderShippedAction(
  orderId: string,
  trackingNumber: string,
  carrier: string
): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  if (!trackingNumber.trim()) return { error: "A tracking number is required to mark an order shipped." };

  const { error } = await supabase.rpc("mark_order_shipped", {
    p_order_id: orderId,
    p_tracking_number: trackingNumber,
    p_carrier: carrier || null,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function markOrderDeliveredAction(orderId: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { error } = await supabase.rpc("mark_order_delivered", { p_order_id: orderId });
  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function releaseExpiredReservationsAction(): Promise<ActionResult & { released?: number }> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { data, error } = await supabase.rpc("expire_stale_reservations");
  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/orders");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin");
  return { success: true, released: (data as number) ?? 0 };
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

export async function verifyPaymentAction(submissionId: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { error } = await supabase.rpc("verify_payment", { p_submission_id: submissionId });
  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/payments");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { success: true };
}

export async function rejectPaymentAction(submissionId: string, reason: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  if (!reason.trim()) return { error: "A reason is required to reject a payment submission." };

  const { error } = await supabase.rpc("reject_payment", {
    p_submission_id: submissionId,
    p_reason: reason,
  });

  if (error) return { error: messageFor(error) };

  revalidatePath("/admin/payments");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { success: true };
}

/**
 * Payment proofs live in the private `payment-proofs` Storage bucket
 * (migration 0010) — owners can read them only through RLS-checked Storage
 * policies, never a public URL. A short-lived signed URL is generated
 * on demand, scoped to the current owner's session (the RLS-respecting
 * client, never the service-role client), and is never persisted.
 */
export async function getPaymentProofUrlAction(
  screenshotPath: string
): Promise<{ url?: string; error?: string }> {
  const { supabase, error: authError } = await requireOwner();
  if (!supabase) return { error: authError };

  const { data, error } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(screenshotPath, 60);

  if (error) return { error: messageFor(error) };
  return { url: data.signedUrl };
}
