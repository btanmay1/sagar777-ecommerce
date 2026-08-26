import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AccountNav } from "@/components/account/account-nav";
import { signOutAction } from "@/app/(auth)/actions";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: middleware already redirects unauthenticated
  // requests to /account/* before this layout renders, but every
  // authenticated surface re-checks here too, so this layout is safe to
  // reuse even if a route is ever reached a different way.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <div className="mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-16 flex-1 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-10">
        <aside>
          <p className="text-xs uppercase tracking-widest text-ink-soft mb-1">
            Welcome
          </p>
          <p className="font-[family-name:var(--font-display)] text-xl text-ink mb-6">
            {profile?.full_name || user.email}
          </p>

          <AccountNav />

          <form action={signOutAction} className="mt-6 md:mt-8">
            <button
              type="submit"
              className="text-sm text-ink-soft hover:text-wine-600 underline underline-offset-4"
            >
              Sign out
            </button>
          </form>
        </aside>

        <div>{children}</div>
      </div>

      <Footer />
    </div>
  );
}
