import { z } from "zod";

/**
 * Address input validation — a UX layer only. The real boundary is the
 * `addresses_owner_self` RLS policy (migration 0005): every row is
 * scoped to `auth.uid() = user_id` regardless of what the client sends.
 */
export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the recipient's full name").max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().trim().min(5, "Enter the street address").max(200, "Address is too long"),
  line2: z.string().trim().max(200, "Address is too long").optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter a city").max(100, "City is too long"),
  state: z.string().trim().min(2, "Enter a state").max(100, "State is too long"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;
