"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, Heart, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Logo, CompactLogo } from "@/components/brand/logo";
import { SuitsMegaMenu } from "@/components/layout/suits-mega-menu";
import { SareesMegaMenu } from "@/components/layout/sarees-mega-menu";
import { LehengasMegaMenu } from "@/components/layout/lehengas-mega-menu";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";

const primaryLinks = [
  { label: "New Arrivals", href: "/collections/new-arrivals" },
  { label: "Sarees", href: "/collections/sarees", mega: "sarees" as const },
  { label: "Suits", href: "/collections/suits", mega: "suits" as const },
  { label: "Lehengas", href: "/collections/lehengas", mega: "lehengas" as const },
  { label: "Anarkalis", href: "/collections/anarkalis" },
  { label: "Sale", href: "/collections/sale" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Elegant sticky-shrink: a slightly taller header at rest, a
  // slightly more compact one once the page has scrolled, with a
  // subtle increase in background opacity/border for separation from
  // content. The header itself always stays a solid ivory/white bar —
  // per brief §7/§8 the official logo needs a consistent, readable
  // field under it at all times, so there's no transparent-over-dark
  // hero mode to fight the brand mark's own colors.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur transition-[background-color,border-color] duration-300",
        scrolled ? "bg-shell/98 border-ink/10" : "bg-shell border-ink/5"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div
          className={cn(
            "grid grid-cols-[minmax(165px,auto)_1fr_auto] items-center transition-[height] duration-200 ease-out",
            scrolled ? "h-18 md:h-20" : "h-[5rem] md:h-28"
          )}
        >
          {/* LEFT — mobile menu trigger (mobile), logo (desktop) */}
          <div className="flex items-center">
            <button
              type="button"
              className="md:hidden p-2 -ml-2 text-ink transition-colors"
              aria-label="Open menu"
              aria-haspopup="dialog"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={ICON_SIZE.lg} />
            </button>

            <Link href="/" className="hidden md:block">
              <Logo priority className={scrolled ? "h-12 w-[140px]" : "h-14 w-[165px]"} />
            </Link>
          </div>

          {/* CENTER — logo (mobile, centered), primary nav (desktop) */}
          <div className="justify-self-center flex items-center">
            <Link href="/" className="md:hidden">
              <CompactLogo priority />
            </Link>

            <nav className="hidden md:flex items-center gap-8 lg:gap-10" aria-label="Primary">
              {primaryLinks.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <div key={link.label} className="relative group">
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center py-8 text-sm font-medium tracking-wide transition-colors",
                        "after:absolute after:left-0 after:-bottom-[1px] after:h-[2px] after:transition-all after:duration-300 after:bg-wine-600",
                        active
                          ? "text-wine-600 after:w-full"
                          : "text-ink-soft hover:text-wine-600 after:w-0 hover:after:w-full"
                      )}
                    >
                      {link.label}
                    </Link>
                    {link.mega === "suits" && <SuitsMegaMenu />}
                    {link.mega === "sarees" && <SareesMegaMenu />}
                    {link.mega === "lehengas" && <LehengasMegaMenu />}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* RIGHT — search, wishlist, bag (all breakpoints); account (desktop only) */}
          <div className="justify-self-end flex items-center gap-1 md:gap-2">
            <button
              type="button"
              aria-label="Search"
              aria-haspopup="dialog"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-ink transition-colors hover:text-wine-600"
            >
              <Search size={ICON_SIZE.md} />
            </button>
            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="p-2 text-ink transition-colors hover:text-wine-600"
            >
              <Heart size={ICON_SIZE.md} />
            </Link>
            <Link
              href="/cart"
              aria-label="Bag"
              className="p-2 text-ink transition-colors hover:text-wine-600"
            >
              <ShoppingBag size={ICON_SIZE.md} />
            </Link>
            <Link
              href="/account"
              aria-label="Account"
              className="hidden md:inline-flex p-2 text-ink transition-colors hover:text-wine-600"
            >
              <User size={ICON_SIZE.md} />
            </Link>
          </div>
        </div>
      </div>

      <MobileNavDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
