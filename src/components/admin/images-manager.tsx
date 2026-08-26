"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload, Trash2, ArrowLeft, ArrowRight, Star, ImageOff } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InlineNotice } from "./inline-notice";
import { ConfirmDialog } from "./confirm-dialog";
import { uploadProductImage, deleteProductImage, reorderProductImages } from "@/lib/admin/products/actions";
import type { AdminImage } from "@/lib/admin/products/types";
import { cn } from "@/lib/utils";

export function ImagesManager({ productId, images }: { productId: string; images: AdminImage[] }) {
  const [items, setItems] = useState(images);
  const [altText, setAltText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, startUpload] = useTransition();
  const [reordering, startReorder] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminImage | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const router = useRouter();

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);

    const fd = new FormData();
    fd.set("file", file);
    fd.set("altText", altText);

    startUpload(async () => {
      const result = await uploadProductImage(productId, fd);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(result.success ?? null);
        setAltText("");
        router.refresh();
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = items.slice();
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setError(null);
    startReorder(async () => {
      const result = await reorderProductImages(
        productId,
        next.map((i) => i.id)
      );
      if (result.error) {
        setError(result.error);
        setItems(items); // revert on failure
      }
    });
  }

  function makePrimary(index: number) {
    if (index === 0) return;
    const next = items.slice();
    const [chosen] = next.splice(index, 1);
    next.unshift(chosen);
    setItems(next);
    setError(null);
    startReorder(async () => {
      const result = await reorderProductImages(
        productId,
        next.map((i) => i.id)
      );
      if (result.error) {
        setError(result.error);
        setItems(items);
      }
    });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletePending(true);
    const result = await deleteProductImage(deleteTarget.id, productId);
    setDeletePending(false);
    setDeleteTarget(null);
    if (result.error) setError(result.error);
    else {
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      router.refresh();
    }
  }

  return (
    <section className="border border-ink/10 bg-white/40 p-6">
      <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-1">Images</h2>
      <p className="text-sm text-ink-soft mb-5">
        4:5 or 3:4, high resolution. The first photo is the primary image shown in listings.
      </p>

      {error && (
        <div className="mb-4">
          <InlineNotice tone="error">{error}</InlineNotice>
        </div>
      )}
      {success && !error && (
        <div className="mb-4">
          <InlineNotice tone="success">{success}</InlineNotice>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
          {items.map((img, index) => (
            <div key={img.id} className="relative border border-ink/10 group">
              <div className="aspect-[4/5] bg-shell-deep overflow-hidden">
                {img.url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- see products-table.tsx: this codebase uses plain <img> throughout for Storage-hosted photos.
                  <img src={img.url} alt={img.altText ?? ""} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <ImageOff size={ICON_SIZE.lg} className="text-ink-soft/40" />
                  </div>
                )}
              </div>

              {index === 0 && (
                <Badge variant="gold" className="absolute top-2 left-2">
                  Primary
                </Badge>
              )}

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink/70 px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  aria-label="Move left"
                  disabled={index === 0 || reordering}
                  onClick={() => move(index, -1)}
                  className="p-1 text-shell disabled:opacity-30"
                >
                  <ArrowLeft size={ICON_SIZE.xs} />
                </button>
                {index !== 0 && (
                  <button
                    type="button"
                    aria-label="Set as primary"
                    title="Set as primary"
                    disabled={reordering}
                    onClick={() => makePrimary(index)}
                    className="p-1 text-shell hover:text-gold-400"
                  >
                    <Star size={ICON_SIZE.xs} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Delete image"
                  title="Delete"
                  onClick={() => setDeleteTarget(img)}
                  className="p-1 text-shell hover:text-wine-400"
                >
                  <Trash2 size={ICON_SIZE.xs} />
                </button>
                <button
                  type="button"
                  aria-label="Move right"
                  disabled={index === items.length - 1 || reordering}
                  onClick={() => move(index, 1)}
                  className="p-1 text-shell disabled:opacity-30"
                >
                  <ArrowRight size={ICON_SIZE.xs} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border-t border-ink/10 pt-5 flex flex-col sm:flex-row items-start sm:items-end gap-3">
        <div className="flex-1 w-full">
          <label className="block text-xs uppercase tracking-widest text-ink-soft mb-2" htmlFor="img-alt">
            Alt text (for this upload)
          </label>
          <Input
            id="img-alt"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="e.g. Model wearing maroon silk saree, front view"
          />
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            id="img-file"
            onChange={handleUpload}
          />
          <Button
            type="button"
            size="sm"
            disabled={uploading}
            className={cn("shrink-0")}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={ICON_SIZE.xs} /> {uploading ? "Uploading…" : "Upload image"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this image?"
        description="This removes the photo from the product and the storage bucket. This can't be undone."
        confirmLabel="Delete"
        pending={deletePending}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
