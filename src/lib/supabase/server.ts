import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server-side Supabase instance, scoped to the current user's session via
 * cookies. Use this in server components, server actions, and route
 * handlers for anything that should respect that user's RLS policies.
 *
 * Do NOT use this for owner-only writes that need to bypass RLS — those
 * go through createServiceClient() below, and must additionally re-check
 * the caller's role server-side before doing anything privileged.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no request context to
            // write to — safe to ignore as long as middleware refreshes
            // the session.
          }
        },
      },
    }
  );
}

/**
 * Service-role Supabase client. Bypasses RLS entirely — this is the ONLY
 * place the service role key is ever read, and this file never runs in
 * the browser. Every function that uses this must independently verify
 * the caller is an authenticated owner before performing any write.
 */
import { createClient as createRawClient } from "@supabase/supabase-js";

export function createServiceClient() {
  return createRawClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
