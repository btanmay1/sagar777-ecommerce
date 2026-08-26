"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Copy, Archive, ArchiveRestore, Trash2, ImageOff } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Badge } from "@/components/ui/badge";
import { formatINR, cn } from "@/lib/utils";
import type { AdminProductListItem } from "@/lib/admin/products/types";
import { setProductActive, deleteProduct } from "@/lib/admin/products/actions";
import { ConfirmDialog } from "./confirm-dialog";
import { DuplicateDialog } from "./duplicate-dialog";
import { InlineNotice } from "./inline-notice";

const stockLabel: Record<AdminProductListItem["stockStatus"], { label: string; variant: "wine" | "gold" | "emerald" }> = {
  out_of_stock: { label: "Out of stock", variant: "wine" },
  low_stock: { label: "Low stock", variant: "gold" },
  in_stock: { label: "In stock", variant: "emerald" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function ProductsTable({ products }: { products: AdminProductListItem[] }) {
  const router = useRouter();
  const [archiveTarget, setArchiveTarget] = useState<AdminProductListItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProductListItem | null>(null);
  const [duplicateTarget, setDuplicateTarget] = useState<AdminProductListItem | null>(null);
  const [pending, setPending] = useState(false);
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);

  async function confirmArchiveToggle() {
    if (!archiveTarget) return;
    setPending(true);
    const result = await setProductActive(archiveTarget.id, !archiveTarget.isActive);
    setPending(false);
    if (result.error) setRowError({ id: archiveTarget.id, message: result.error });
    setArchiveTarget(null);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setPending(true);
    const result = await deleteProduct(deleteTarget.id);
    setPending(false);
    if (result.error) {
      setRowError({ id: deleteTarget.id, message: result.error });
      setDeleteTarget(null);
      return;
    }
    setDeleteTarget(null);
    router.refresh();
  }

  if (products.length === 0) {
    return (
      <div className="border border-ink/10 bg-white/40 p-10 text-center">
        <p className="text-sm text-ink-soft">No products match these filters.</p>
      </div>
    );
  }

  return (
    <>
      <div className="border border-ink/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
              <th className="px-4 py-3 font-normal">Image</th>
              <th className="px-4 py-3 font-normal">Product</th>
              <th className="px-4 py-3 font-normal">SKU</th>
              <th className="px-4 py-3 font-normal">Category</th>
              <th className="px-4 py-3 font-normal">Price</th>
              <th className="px-4 py-3 font-normal">Stock</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Updated</th>
              <th className="px-4 py-3 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <Fragment key={p.id}>
                <tr className="border-b border-ink/5 last:border-b-0 hover:bg-shell-deep/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="h-14 w-11 bg-shell-deep flex items-center justify-center overflow-hidden">
                      {p.primaryImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- consistent with the rest of the codebase (see product-card.tsx), which uses plain <img> throughout since next/image remotePatterns isn't configured for the Supabase Storage host.
                        <img
                          src={p.primaryImageUrl}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageOff size={ICON_SIZE.sm} className="text-ink-soft/40" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-[220px]">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="text-ink hover:text-wine-600 transition-colors line-clamp-2"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-soft font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 text-ink-soft">{p.categoryName}</td>
                  <td className="px-4 py-3">
                    <div className="text-ink">{formatINR(p.price)}</div>
                    {p.mrp > p.price && (
                      <div className="text-xs text-ink-soft/60 line-through">{formatINR(p.mrp)}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={stockLabel[p.stockStatus].variant}>
                      {stockLabel[p.stockStatus].label}
                    </Badge>
                    <div className="text-xs text-ink-soft mt-1">{p.totalAvailable} units</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.isActive ? "emerald" : "muted"}>
                      {p.isActive ? "Active" : "Archived"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-soft text-xs whitespace-nowrap">{formatDate(p.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${p.id}`}
                        aria-label={`Edit ${p.name}`}
                        title="Edit"
                        className="p-2 text-ink-soft hover:text-wine-600 transition-colors"
                      >
                        <Pencil size={ICON_SIZE.sm} />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Duplicate ${p.name}`}
                        title="Duplicate"
                        className="p-2 text-ink-soft hover:text-wine-600 transition-colors"
                        onClick={() => setDuplicateTarget(p)}
                      >
                        <Copy size={ICON_SIZE.sm} />
                      </button>
                      <button
                        type="button"
                        aria-label={p.isActive ? `Archive ${p.name}` : `Activate ${p.name}`}
                        title={p.isActive ? "Archive" : "Activate"}
                        className="p-2 text-ink-soft hover:text-wine-600 transition-colors"
                        onClick={() => setArchiveTarget(p)}
                      >
                        {p.isActive ? <Archive size={ICON_SIZE.sm} /> : <ArchiveRestore size={ICON_SIZE.sm} />}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${p.name}`}
                        title="Delete"
                        className="p-2 text-ink-soft hover:text-wine-600 transition-colors"
                        onClick={() => setDeleteTarget(p)}
                      >
                        <Trash2 size={ICON_SIZE.sm} />
                      </button>
                    </div>
                  </td>
                </tr>
                {rowError?.id === p.id && (
                  <tr>
                    <td colSpan={9} className={cn("px-4 pb-3")}>
                      <InlineNotice tone="error">{rowError.message}</InlineNotice>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {archiveTarget && (
        <ConfirmDialog
          open={Boolean(archiveTarget)}
          onOpenChange={(open) => !open && setArchiveTarget(null)}
          title={archiveTarget.isActive ? "Archive this product?" : "Activate this product?"}
          description={
            archiveTarget.isActive
              ? `"${archiveTarget.name}" will be hidden from the storefront immediately. You can reactivate it any time.`
              : `"${archiveTarget.name}" will become visible on the storefront immediately.`
          }
          confirmLabel={archiveTarget.isActive ? "Archive" : "Activate"}
          destructive={archiveTarget.isActive}
          pending={pending}
          onConfirm={confirmArchiveToggle}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title="Delete this product?"
          description={`This permanently removes "${deleteTarget.name}", its variants, and its photos. This can't be undone. Products with order history can't be deleted — archive them instead.`}
          confirmLabel="Delete permanently"
          destructive
          pending={pending}
          onConfirm={confirmDelete}
        />
      )}

      {duplicateTarget && (
        <DuplicateDialog
          open={Boolean(duplicateTarget)}
          onOpenChange={(open) => !open && setDuplicateTarget(null)}
          sourceProductId={duplicateTarget.id}
          sourceSku={duplicateTarget.sku}
          sourceSlug={duplicateTarget.slug}
        />
      )}
    </>
  );
}
