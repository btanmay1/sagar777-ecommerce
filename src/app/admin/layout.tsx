import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/(auth)/actions";

/**
 * Every route under /admin renders through this layout. Middleware
 * already blocks non-owners before this runs, but this re-checks
 * independently — a layout is a much smaller, easier-to-audit surface
 * than trusting middleware alone, and this is what actually decides what
 * gets rendered. The database is still the real boundary underneath both:
 * every owner-only table/function checks public.is_owner() itself.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "owner") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-ink text-shell flex">
      <aside className="w-60 shrink-0 border-r border-shell/10 flex flex-col">
        <div className="px-6 py-6 border-b border-shell/10">
          <p className="font-[family-name:var(--font-display)] text-xl tracking-wide">
            SAGAR777
          </p>
          <p className="text-[11px] uppercase tracking-widest text-shell/50 mt-1">
            Owner Console
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
          <Link href="/admin" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm">
            Overview
          </Link>
          <Link href="/admin/products" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm text-shell/60">
            Products
          </Link>
          <Link href="/admin/orders" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm text-shell/60">
            Orders
          </Link>
          <Link href="/admin/inventory" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm text-shell/60">
            Inventory
          </Link>
          <Link href="/admin/payments" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm text-shell/60">
            Payments
          </Link>
          <Link href="/admin/analytics" className="block px-3 py-2.5 hover:bg-shell/10 rounded-sm text-shell/60">
            Analytics
          </Link>
        </nav>

        <div className="px-6 py-5 border-t border-shell/10">
          <p className="text-xs text-shell/50 mb-2">
            {profile?.full_name || user.email}
          </p>
          <form action={signOutAction}>
            <button
              type="submit"
              className="text-xs text-shell/60 hover:text-shell underline underline-offset-4"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 bg-shell text-ink px-8 py-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
