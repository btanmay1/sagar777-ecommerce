import { createClient } from "@/lib/supabase/server";

/**
 * Re-verifies the caller is an authenticated owner before any admin
 * server action does a write. The `/admin` layout already gates page
 * *rendering* the same way, and every table/RPC this code touches has its
 * own owner check underneath (RLS on products/variants/images, is_owner()
 * inside the 0012 RPCs) — this is defense in depth, not the real
 * boundary, matching the pattern in src/app/admin/layout.tsx.
 */
export async function requireOwner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, isOwner: false as const };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return { supabase, user, isOwner: profile?.role === "owner" };
}
