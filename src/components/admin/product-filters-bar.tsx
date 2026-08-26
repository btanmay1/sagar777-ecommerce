"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { AdminCategory } from "@/lib/admin/products/types";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Archived" },
];

const stockOptions = [
  { value: "all", label: "All stock levels" },
  { value: "in_stock", label: "In stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];

const sortOptions = [
  { value: "updated_desc", label: "Recently updated" },
  { value: "updated_asc", label: "Oldest updated" },
  { value: "name_asc", label: "Name: A–Z" },
  { value: "name_desc", label: "Name: Z–A" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "stock_asc", label: "Stock: Low to High" },
];

export function ProductFiltersBar({ categories }: { categories: AdminCategory[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(searchParams.get("search") ?? "");

  function setParam(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") params.set(key, value);
    else params.delete(key);
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setParam("search", searchValue.trim() || undefined);
  }

  const hasFilters = Boolean(
    searchParams.get("search") ||
      searchParams.get("category") ||
      (searchParams.get("status") && searchParams.get("status") !== "all") ||
      (searchParams.get("stock") && searchParams.get("stock") !== "all")
  );

  function clearAll() {
    setSearchValue("");
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-3">
      <form onSubmit={onSearchSubmit} className="relative flex-1 min-w-[220px]">
        <Search size={ICON_SIZE.sm} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
        <Input
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search name, SKU, or slug…"
          className="pl-10"
          aria-label="Search products"
        />
      </form>

      <div className="grid grid-cols-2 gap-3 md:flex md:gap-3">
        <Select
          aria-label="Category"
          value={searchParams.get("category") ?? "all"}
          onChange={(e) => setParam("category", e.target.value)}
          className="min-w-[150px]"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Status"
          value={searchParams.get("status") ?? "all"}
          onChange={(e) => setParam("status", e.target.value)}
          className="min-w-[140px]"
        >
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Stock"
          value={searchParams.get("stock") ?? "all"}
          onChange={(e) => setParam("stock", e.target.value)}
          className="min-w-[150px]"
        >
          {stockOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Sort by"
          value={searchParams.get("sort") ?? "updated_desc"}
          onChange={(e) => setParam("sort", e.target.value)}
          className="min-w-[170px]"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="flex items-center gap-1 text-xs text-wine-600 underline underline-offset-4 whitespace-nowrap"
        >
          <X size={ICON_SIZE.xs} /> Clear filters
        </button>
      )}
    </div>
  );
}
