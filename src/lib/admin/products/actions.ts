"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "./auth";
import {
  isSkuTaken,
  isSlugTaken,
  isVariantSkuTaken,
} from "./queries";
import {
  productSchema,
  variantSchema,
  readProductFormValues,
  fieldErrorsFromZodIssues,
} from "@/lib/validation/product";

export type AdminActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
};

/**
 * PostgREST error codes surfaced back as plain-English field errors —
 * the schema (0003) is the real boundary (unique SKU/slug, price <= mrp
 * check constraint); this just gives the form something better than a
 * raw Postgres message to show when a race or a stale form catches
 * something client-side validation missed.
 */
function mapDbError(message: string): AdminActionState {
  if (message.includes("products_sku_key")) {
    return { error: "Save failed.", fieldErrors: { sku: "This SKU is already in use." } };
  }
  if (message.includes("products_slug_key")) {
    return { error: "Save failed.", fieldErrors: { slug: "This slug is already in use." } };
  }
  if (message.includes("price_not_above_mrp")) {
    return { error: "Save failed.", fieldErrors: { price: "Selling price cannot exceed MRP." } };
  }
  return { error: message };
}

export async function createProduct(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const raw = readProductFormValues(formData);
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFromZodIssues(parsed.error.issues),
    };
  }
  
  const d = parsed.data;
  
  // Auto-generate missing values so owner doesn't need technical knowledge
  const finalSlug = d.slug || d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const finalSku = d.sku || `SGR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  if (await isSkuTaken(finalSku)) {
    return { error: "Please check the highlighted fields.", fieldErrors: { sku: "This SKU is already in use." } };
  }
  if (await isSlugTaken(finalSlug)) {
    return { error: "Please check the highlighted fields.", fieldErrors: { slug: "This slug is already in use." } };
  }
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: d.name,
      sku: finalSku,
      slug: finalSlug,
      category_id: d.categoryId,
      description: d.description || null,
      fabric: d.fabric || null,
      work: d.work || null,
      occasion: d.occasion || null,
      care_instructions: d.careInstructions || null,
      mrp: d.mrp,
      price: d.price,
      made_to_order: d.madeToOrder,
      is_active: d.isActive,
      is_featured: d.isFeatured,
      is_new_arrival: d.isNewArrival,
      is_bestseller: d.isBestseller,
      meta_title: d.metaTitle || null,
      meta_description: d.metaDescription || null,
    })
    .select("id")
    .single();

  if (error || !data) return mapDbError(error?.message ?? "Could not create the product.");

  await supabase.rpc("admin_log_event", {
    p_action: "PRODUCT_CREATED",
    p_entity: "product",
    p_entity_id: data.id,
    p_metadata: { name: d.name, sku: d.sku },
  });

  revalidatePath("/admin/products");
  redirect(`/admin/products/${data.id}?toast=created`);
}

export async function updateProduct(
  productId: string,
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const raw = readProductFormValues(formData);
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFromZodIssues(parsed.error.issues),
    };
  }
  
  const d = parsed.data;
  
  const finalSlug = d.slug || d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const finalSku = d.sku || `SGR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  if (await isSkuTaken(finalSku, productId)) {
    return { error: "Please check the highlighted fields.", fieldErrors: { sku: "This SKU is already in use." } };
  }
  if (await isSlugTaken(finalSlug, productId)) {
    return { error: "Please check the highlighted fields.", fieldErrors: { slug: "This slug is already in use." } };
  }

  const { error } = await supabase
    .from("products")
    .update({
      name: d.name,
      sku: finalSku,
      slug: finalSlug,
      category_id: d.categoryId,
      description: d.description || null,
      fabric: d.fabric || null,
      work: d.work || null,
      occasion: d.occasion || null,
      care_instructions: d.careInstructions || null,
      mrp: d.mrp,
      price: d.price,
      made_to_order: d.madeToOrder,
      is_active: d.isActive,
      is_featured: d.isFeatured,
      is_new_arrival: d.isNewArrival,
      is_bestseller: d.isBestseller,
      meta_title: d.metaTitle || null,
      meta_description: d.metaDescription || null,
    })
    .eq("id", productId);

  if (error) return mapDbError(error.message);

  await supabase.rpc("admin_log_event", {
    p_action: "PRODUCT_UPDATED",
    p_entity: "product",
    p_entity_id: productId,
    p_metadata: { name: d.name },
  });

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  return { success: "Product saved." };
}

export async function setProductActive(productId: string, isActive: boolean) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", productId);

  if (error) return { error: error.message };

  await supabase.rpc("admin_log_event", {
    p_action: isActive ? "PRODUCT_ACTIVATED" : "PRODUCT_ARCHIVED",
    p_entity: "product",
    p_entity_id: productId,
    p_metadata: null,
  });

  revalidatePath("/admin/products");
  return { success: isActive ? "Product activated." : "Product archived." };
}

export async function deleteProduct(productId: string) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  // Clean up storage objects first — product_images rows cascade away with
  // the product, but the underlying files in the bucket would otherwise be
  // orphaned (Postgres has no way to reach into Storage from SQL).
  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", productId);

  if (images && images.length > 0) {
    await supabase.storage
      .from("product-images")
      .remove(images.map((i) => i.storage_path));
  }

  const { error } = await supabase.rpc("admin_delete_product", { p_product_id: productId });
  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: "Product deleted." };
}

export async function duplicateProduct(productId: string, newSku: string, newSlug: string) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  if (await isSkuTaken(newSku)) return { error: "That SKU is already in use." };
  if (await isSlugTaken(newSlug)) return { error: "That slug is already in use." };

  const { data, error } = await supabase.rpc("admin_duplicate_product", {
    p_product_id: productId,
    p_new_sku: newSku,
    p_new_slug: newSlug,
    p_new_name: null,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: "Product duplicated as a draft.", newProductId: data as string };
}

// ---------------------------------------------------------------------------
// Variants
// ---------------------------------------------------------------------------

function readVariantForm(formData: FormData) {
  return {
    sku: String(formData.get("sku") ?? ""),
    size: String(formData.get("size") ?? ""),
    color: String(formData.get("color") ?? ""),
    initialStock: String(formData.get("initialStock") ?? "0"),
    lowStockThreshold: String(formData.get("lowStockThreshold") ?? "3"),
  };
}

export async function createVariant(
  productId: string,
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const parsed = variantSchema.safeParse(readVariantForm(formData));
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFromZodIssues(parsed.error.issues),
    };
  }
  const d = parsed.data;

  // Auto-generate variant SKU based on product ID and random string
  const finalSku = d.sku || `SGR-V-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  if (await isVariantSkuTaken(finalSku)) {
    return { error: "Please check the highlighted fields.", fieldErrors: { sku: "This SKU is already in use." } };
  }

  const { error } = await supabase.rpc("admin_create_variant", {
    p_product_id: productId,
    p_sku: finalSku,
    p_size: d.size || null,
    p_color: d.color || null,
    p_initial_stock: d.initialStock,
    p_low_stock_threshold: d.lowStockThreshold,
  });

  if (error) {
    if (error.message.includes("product_variants_product_id_size_color_key")) {
      return {
        error: "Please check the highlighted fields.",
        fieldErrors: { size: "A variant with this size + color already exists." },
      };
    }
    return { error: error.message };
  }

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Variant added." };
}

export async function updateVariant(
  variantId: string,
  productId: string,
  formData: FormData
) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const parsed = variantSchema
    .omit({ initialStock: true, lowStockThreshold: true })
    .safeParse({
      sku: String(formData.get("sku") ?? ""),
      size: String(formData.get("size") ?? ""),
      color: String(formData.get("color") ?? ""),
    });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid variant details." };
  }
  const d = parsed.data;
  const isActive = formData.get("isActive") === "on";

  const finalSku = d.sku || `SGR-V-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  if (await isVariantSkuTaken(finalSku, variantId)) {
    return { error: "This SKU is already in use." };
  }

  const { error } = await supabase
    .from("product_variants")
    .update({ sku: finalSku, size: d.size || null, color: d.color || null, is_active: isActive })
    .eq("id", variantId);

  if (error) {
    if (error.message.includes("product_variants_product_id_size_color_key")) {
      return { error: "A variant with this size + color already exists." };
    }
    return { error: error.message };
  }

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Variant updated." };
}

export async function deleteVariant(variantId: string, productId: string) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const { error } = await supabase.rpc("admin_delete_variant", { p_variant_id: variantId });
  if (error) return { error: error.message };

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Variant deleted." };
}

export async function adjustVariantStock(
  variantId: string,
  productId: string,
  delta: number,
  note?: string
) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };
  if (!Number.isFinite(delta) || delta === 0) return { error: "Enter a non-zero adjustment." };

  const { error } = await supabase.rpc("admin_adjust_stock", {
    p_variant_id: variantId,
    p_delta: Math.trunc(delta),
    p_note: note || "Owner stock adjustment",
  });

  if (error) return { error: error.message };

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Stock updated." };
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

export async function uploadProductImage(productId: string, formData: FormData) {
  const { supabase, user, isOwner } = await requireOwner();
  if (!isOwner || !user) return { error: "You must be signed in as an owner to do this." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file to upload." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "Only image files are supported." };
  }
  if (file.size > 8 * 1024 * 1024) {
    return { error: "Image must be under 8MB." };
  }

  const altText = String(formData.get("altText") ?? "");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${productId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) return { error: uploadError.message };

  const { data: existing } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextSortOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0;

  const { error: insertError } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: path,
    alt_text: altText || null,
    sort_order: nextSortOrder,
  });

  if (insertError) {
    await supabase.storage.from("product-images").remove([path]);
    return { error: insertError.message };
  }

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Image uploaded." };
}

export async function deleteProductImage(imageId: string, productId: string) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const { data: image } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("id", imageId)
    .single();

  const { error } = await supabase.from("product_images").delete().eq("id", imageId);
  if (error) return { error: error.message };

  if (image?.storage_path) {
    await supabase.storage.from("product-images").remove([image.storage_path]);
  }

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Image removed." };
}

/** Full reorder: `orderedImageIds` is the complete, final left-to-right
 *  order. Index 0 becomes sort_order 0 and is therefore the primary image
 *  — mapProduct()/mapListItem() both already treat the lowest sort_order
 *  as first, so "set primary" is just a special case of reordering. */
export async function reorderProductImages(productId: string, orderedImageIds: string[]) {
  const { supabase, isOwner } = await requireOwner();
  if (!isOwner) return { error: "You must be signed in as an owner to do this." };

  const updates = orderedImageIds.map((id, index) =>
    supabase.from("product_images").update({ sort_order: index }).eq("id", id).eq("product_id", productId)
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) return { error: failed.error.message };

  revalidatePath(`/admin/products/${productId}`);
  return { success: "Image order updated." };
}
