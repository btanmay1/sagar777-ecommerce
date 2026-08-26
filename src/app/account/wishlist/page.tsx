import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getWishlistEntries } from "@/lib/account/queries";
import { WishlistItemCard } from "@/components/account/wishlist-item-card";
import { EmptyWishlist } from "@/components/account/empty-wishlist";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // The account layout already redirects unauthenticated visitors before
  // this renders — `user` is guaranteed here, this is just narrowing.
  const entries = user ? await getWishlistEntries(user.id) : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink">
          Wishlist
        </h1>
        {entries.length > 0 && (
          <p className="text-sm text-ink-soft">
            {entries.length} {entries.length === 1 ? "piece" : "pieces"} saved
          </p>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyWishlist />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
          {entries.map((entry) => (
            <WishlistItemCard key={entry.wishlistId} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
