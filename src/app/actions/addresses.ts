"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addressSchema } from "@/lib/validation/address";

export type AddressActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
};

function parseAddressForm(formData: FormData) {
  return addressSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    line1: String(formData.get("line1") ?? ""),
    line2: String(formData.get("line2") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    pincode: String(formData.get("pincode") ?? ""),
    isDefault: formData.get("isDefault") === "on",
  });
}

export async function addAddressAction(
  _prev: AddressActionState,
  formData: FormData
): Promise<AddressActionState> {
  const parsed = parseAddressForm(formData);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Please check the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { isDefault, ...rest } = parsed.data;

  // A brand-new address becomes the default automatically if it's the
  // customer's first one, so they're never left with zero default address.
  const { count: existingCount } = await supabase
    .from("addresses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const shouldBeDefault = isDefault || !existingCount;

  if (shouldBeDefault) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  const { error } = await supabase.from("addresses").insert({
    user_id: user.id,
    full_name: rest.fullName,
    phone: rest.phone,
    line1: rest.line1,
    line2: rest.line2 || null,
    city: rest.city,
    state: rest.state,
    pincode: rest.pincode,
    is_default: shouldBeDefault,
  });

  if (error) return { error: "Could not save this address. Please try again." };

  revalidatePath("/account/addresses");
  return { success: "Address saved." };
}

export async function updateAddressAction(
  addressId: string,
  _prev: AddressActionState,
  formData: FormData
): Promise<AddressActionState> {
  const parsed = parseAddressForm(formData);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Please check the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { isDefault, ...rest } = parsed.data;

  if (isDefault) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  const { error } = await supabase
    .from("addresses")
    .update({
      full_name: rest.fullName,
      phone: rest.phone,
      line1: rest.line1,
      line2: rest.line2 || null,
      city: rest.city,
      state: rest.state,
      pincode: rest.pincode,
      is_default: !!isDefault,
    })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) return { error: "Could not update this address. Please try again." };

  revalidatePath("/account/addresses");
  return { success: "Address updated." };
}

export async function deleteAddressAction(addressId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { data: deleted, error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id)
    .select("is_default")
    .maybeSingle();

  if (error) return { error: "Could not delete this address. Please try again." };

  // If the default address was just removed, promote the next most
  // recent one so there's always a clear default for checkout.
  if (deleted?.is_default) {
    const { data: nextAddress } = await supabase
      .from("addresses")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (nextAddress) {
      await supabase.from("addresses").update({ is_default: true }).eq("id", nextAddress.id);
    }
  }

  revalidatePath("/account/addresses");
  return {};
}

export async function setDefaultAddressAction(addressId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) return { error: "Could not update your default address." };

  revalidatePath("/account/addresses");
  return {};
}
