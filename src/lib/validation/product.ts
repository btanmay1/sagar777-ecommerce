import { z } from "zod";

/**
 * Admin product/variant input validation. This is a UX layer only — the
 * real boundary is the `products`/`product_variants` check constraints and
 * the owner-only RLS policies (0003) plus the SECURITY DEFINER RPCs added
 * in 0012 for anything touching `inventory`. Never assume client-side
 * validation passing means the write will succeed; every action below
 * still surfaces the database's own rejection (e.g. price > MRP, duplicate
 * SKU) as a field/form error.
 */

const money = z
  .union([z.string(), z.number()])
  .transform((v) => Number(v))
  .pipe(z.number().nonnegative("Must be zero or more"));

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(200),
    sku: z
      .string()
      .trim()
      .max(50)
      .regex(/^[A-Za-z0-9-_]*$/, "Use letters, numbers, - and _ only")
      .optional()
      .or(z.literal("")),
    slug: z
      .string()
      .trim()
      .max(200)
      .regex(/^[a-z0-9]*(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only")
      .optional()
      .or(z.literal("")),
    categoryId: z.string().uuid("Choose a category"),
    description: z.string().trim().max(5000).optional().or(z.literal("")),
    fabric: z.string().trim().max(200).optional().or(z.literal("")),
    work: z.string().trim().max(200).optional().or(z.literal("")),
    occasion: z.string().trim().max(200).optional().or(z.literal("")),
    careInstructions: z.string().trim().max(2000).optional().or(z.literal("")),
    mrp: money,
    price: money,
    madeToOrder: z.boolean().default(false),
    isActive: z.boolean().default(false),
    isFeatured: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isBestseller: z.boolean().default(false),
    metaTitle: z.string().trim().max(70).optional().or(z.literal("")),
    metaDescription: z.string().trim().max(160).optional().or(z.literal("")),
  })
  .refine((data) => data.price <= data.mrp, {
    message: "Selling price cannot be higher than MRP",
    path: ["price"],
  });

export type ProductInput = z.infer<typeof productSchema>;

export const variantSchema = z.object({
  sku: z
    .string()
    .trim()
    .max(60)
    .regex(/^[A-Za-z0-9-_]*$/, "Use letters, numbers, - and _ only")
    .optional()
    .or(z.literal("")),
  size: z.string().trim().max(30).optional().or(z.literal("")),
  color: z.string().trim().max(30).optional().or(z.literal("")),
  initialStock: z
    .union([z.string(), z.number()])
    .transform((v) => Number(v))
    .pipe(z.number().int("Whole numbers only").nonnegative("Must be zero or more")),
  lowStockThreshold: z
    .union([z.string(), z.number()])
    .transform((v) => Number(v))
    .pipe(z.number().int("Whole numbers only").nonnegative("Must be zero or more"))
    .default(3),
});

export type VariantInput = z.infer<typeof variantSchema>;

/**
 * Reads the raw product form fields off a FormData in the exact shape
 * `productSchema` expects. Shared between the server action (the real
 * boundary) and the client form (so it can validate before the network
 * round-trip) — keeping one copy means the two can never drift apart.
 */
export function readProductFormValues(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    sku: String(formData.get("sku") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    description: String(formData.get("description") ?? ""),
    fabric: String(formData.get("fabric") ?? ""),
    work: String(formData.get("work") ?? ""),
    occasion: String(formData.get("occasion") ?? ""),
    careInstructions: String(formData.get("careInstructions") ?? ""),
    mrp: String(formData.get("mrp") ?? ""),
    price: String(formData.get("price") ?? ""),
    madeToOrder: formData.get("madeToOrder") === "on",
    isActive: formData.get("isActive") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    isNewArrival: formData.get("isNewArrival") === "on",
    isBestseller: formData.get("isBestseller") === "on",
    metaTitle: String(formData.get("metaTitle") ?? ""),
    metaDescription: String(formData.get("metaDescription") ?? ""),
  };
}

/** Flattens zod issues into the `{ fieldName: message }` shape the admin
 *  forms display inline — one issue per field, first one wins. */
export function fieldErrorsFromZodIssues(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

/** Turns a product name into a URL slug — the form auto-fills this, and it
 *  stays editable so an owner can override it. */
export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
