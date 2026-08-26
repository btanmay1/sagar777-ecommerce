"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const accountNav = [
  { label: "Overview", href: "/account" },
  { label: "My Orders", href: "/account/orders" },
  { label: "Wishlist", href: "/account/wishlist" },
  { label: "Saved Addresses", href: "/account/addresses" },
  { label: "Account Security", href: "/account/security" },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible -mx-1 px-1 md:mx-0 md:px-0 no-scrollbar">
      {accountNav.map((item) => {
        const active =
          item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap px-3 py-2.5 text-sm border-l-2 transition-colors",
              active
                ? "border-wine-600 text-wine-600 bg-shell-deep"
                : "border-transparent text-ink-soft hover:text-wine-600 hover:bg-shell-deep"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
