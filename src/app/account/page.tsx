import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAddressCount, getWishlistCount } from "@/lib/account/queries";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "My Account" };

const orderStatusCards = [
  { label: "Pending Requests", count: 0, href: "/account/orders?status=pending" },
  { label: "Payment Pending", count: 0, href: "/account/orders?status=payment_pending" },
  { label: "Confirmed Orders", count: 0, href: "/account/orders?status=confirmed" },
  { label: "Delivered Orders", count: 0, href: "/account/orders?status=delivered" },
];

export default async function AccountOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [wishlistCount, addressCount] = user
    ? await Promise.all([getWishlistCount(user.id), getAddressCount(user.id)])
    : [0, 0];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink mb-1">
          Overview
        </h1>
        <p className="text-sm text-ink-soft">{user?.email}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Link
          href="/account/wishlist"
          className="border border-ink/10 bg-white/40 px-5 py-6 hover:border-wine-600/40 transition-colors"
        >
          <p className="text-3xl font-[family-name:var(--font-display)] text-wine-800">
            {wishlistCount}
          </p>
          <p className="text-xs uppercase tracking-widest text-ink-soft mt-2">
            Wishlist
          </p>
        </Link>
        <Link
          href="/account/addresses"
          className="border border-ink/10 bg-white/40 px-5 py-6 hover:border-wine-600/40 transition-colors"
        >
          <p className="text-3xl font-[family-name:var(--font-display)] text-wine-800">
            {addressCount}
          </p>
          <p className="text-xs uppercase tracking-widest text-ink-soft mt-2">
            Saved Addresses
          </p>
        </Link>
        <Link
          href="/cart"
          className="border border-ink/10 bg-white/40 px-5 py-6 hover:border-wine-600/40 transition-colors col-span-2 md:col-span-1"
        >
          <p className="text-3xl font-[family-name:var(--font-display)] text-wine-800">
            →
          </p>
          <p className="text-xs uppercase tracking-widest text-ink-soft mt-2">
            View Your Bag
          </p>
        </Link>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-ink">
            Order Status
          </h2>
          <Badge variant="muted">Coming soon</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {orderStatusCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="border border-ink/10 bg-white/40 px-5 py-6 hover:border-wine-600/40 transition-colors"
            >
              <p className="text-3xl font-[family-name:var(--font-display)] text-wine-800">
                {card.count}
              </p>
              <p className="text-xs uppercase tracking-widest text-ink-soft mt-2">
                {card.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border border-ink/10 bg-white/40 p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-ink">
            Recent Orders
          </h2>
          <Badge variant="muted">Coming soon</Badge>
        </div>
        <p className="text-sm text-ink-soft leading-relaxed">
          Your order requests will appear here once checkout is live. Every
          order will show its full timeline — requested, owner approval,
          payment, confirmation, packed, shipped, delivered — so you always
          know exactly where things stand.
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="border border-ink/10 bg-white/40 p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-2">
            Profile
          </h2>
          <p className="text-sm text-ink-soft leading-relaxed">
            Update your name, phone number and password.
          </p>
          <Link
            href="/account/security"
            className="inline-block mt-4 text-sm text-wine-600 hover:underline"
          >
            Manage account security →
          </Link>
        </div>
        <div className="border border-ink/10 bg-white/40 p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-2">
            Saved Addresses
          </h2>
          <p className="text-sm text-ink-soft leading-relaxed">
            Add an address so checkout is one step faster next time.
          </p>
          <Link
            href="/account/addresses"
            className="inline-block mt-4 text-sm text-wine-600 hover:underline"
          >
            Manage addresses →
          </Link>
        </div>
      </section>
    </div>
  );
}
