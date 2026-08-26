import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminProducts, getAdminCategories } from "@/lib/admin/products/queries";
import type { AdminSort, StatusFilter, StockFilter } from "@/lib/admin/products/types";
import { ProductFiltersBar } from "@/components/admin/product-filters-bar";
import { ProductsTable } from "@/components/admin/products-table";
import { ICON_SIZE } from "@/lib/design-tokens";

export const metadata: Metadata = { title: "Products — Owner Console" };

const PAGE_SIZE = 20;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const [{ items, total }, categories] = await Promise.all([
    getAdminProducts({
      search: params.search,
      categorySlug: params.category,
      status: (params.status as StatusFilter) || "all",
      stock: (params.stock as StockFilter) || "all",
      sort: (params.sort as AdminSort) || "updated_desc",
      page,
      pageSize: PAGE_SIZE,
    }),
    getAdminCategories(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">Products</h1>
          <p className="text-sm text-ink-soft mt-1">
            {total} {total === 1 ? "product" : "products"} in the catalog
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/products/new">
            <Plus size={ICON_SIZE.sm} /> New product
          </Link>
        </Button>
      </div>

      <div className="mb-6">
        <ProductFiltersBar categories={categories} />
      </div>

      <ProductsTable products={items} />

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const search = new URLSearchParams(
              Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
            );
            search.set("page", String(p));
            return (
              <Link
                key={p}
                href={`/admin/products?${search.toString()}`}
                className={
                  p === page
                    ? "h-8 w-8 flex items-center justify-center bg-wine-600 text-shell"
                    : "h-8 w-8 flex items-center justify-center border border-ink/15 text-ink-soft hover:border-wine-600"
                }
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
