"use client";

import { useState, useTransition } from "react";
import { toggleWishlistAction } from "@/app/actions/wishlist";

/**
 * Backs a wishlist heart toggle with real persistence when the visitor is
 * signed in, via `wishlist_owner_self` RLS — no account required to
 * browse or use the heart itself (per product spec §8), so signed-out
 * visitors just get an optimistic, local-only toggle exactly as before.
 *
 * Deliberately does not hydrate `initialWishlisted` from the server: that
 * would mean fetching the full wishlist product-id set on every listing
 * page (homepage, collections, search) just to paint hearts correctly,
 * which is a much bigger change than this hook's job. The heart starts
 * unfilled on every page load; toggling it is what persists. The
 * authoritative view of what's actually saved always lives at
 * /account/wishlist.
 */
export function useWishlistToggle(productId: string, initialWishlisted = false) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, startTransition] = useTransition();

  const toggle = () => {
    const optimistic = !wishlisted;
    setWishlisted(optimistic);
    startTransition(async () => {
      const result = await toggleWishlistAction(productId);
      if (result.authenticated) {
        setWishlisted(result.wishlisted);
      }
      // Not authenticated: keep the optimistic local value, unchanged
      // from the pre-existing guest behavior.
    });
  };

  return { wishlisted, toggle, isPending };
}
