import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Route-protection map. Anything under these prefixes requires a session;
 * `/admin` additionally requires `profiles.role = 'owner'`. This is a UX
 * convenience — the real authorization boundary is RLS + the
 * SECURITY DEFINER functions checked in the database, not this redirect.
 */
const CUSTOMER_ONLY_PREFIXES = ["/account", "/checkout"];
const OWNER_ONLY_PREFIXES = ["/admin"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: do not run any logic between createServerClient and
  // getUser(). A stray return here can randomly log users out because the
  // session cookie never gets refreshed.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const needsCustomer = CUSTOMER_ONLY_PREFIXES.some((p) => path.startsWith(p));
  const needsOwner = OWNER_ONLY_PREFIXES.some((p) => path.startsWith(p));

  if ((needsCustomer || needsOwner) && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("next", path);
    return NextResponse.redirect(redirectUrl);
  }

  if (needsOwner && user) {
    // Cheap role check here is a UX gate only (fewer flashes of admin UI
    // before a client-side bounce). src/app/admin/layout.tsx re-verifies
    // the role server-side with the user's own RLS-scoped client before
    // rendering anything, and every owner-only table/function re-checks
    // role at the database level regardless of what middleware decided.
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "owner") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return supabaseResponse;
}
