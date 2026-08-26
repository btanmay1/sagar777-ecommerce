"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InlineNotice } from "./inline-notice";
import { duplicateProduct } from "@/lib/admin/products/actions";
import { slugify } from "@/lib/validation/product";

export function DuplicateDialog({
  open,
  onOpenChange,
  sourceProductId,
  sourceSku,
  sourceSlug,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceProductId: string;
  sourceSku: string;
  sourceSlug: string;
}) {
  const router = useRouter();
  const [sku, setSku] = useState(`${sourceSku}-COPY`);
  const [slug, setSlug] = useState(`${sourceSlug}-copy`);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setPending(true);
    setError(null);
    const result = await duplicateProduct(sourceProductId, sku, slug);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onOpenChange(false);
    if (result.newProductId) router.push(`/admin/products/${result.newProductId}?toast=duplicated`);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=open]:[animation:sagar-overlay-in_200ms_ease-out] data-[state=closed]:[animation:sagar-overlay-out_150ms_ease-in]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 border border-ink/10 bg-shell p-6 focus:outline-none"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-gold-50 text-gold-600">
              <Copy size={ICON_SIZE.sm} />
            </div>
            <DialogPrimitive.Title className="font-[family-name:var(--font-display)] text-lg text-ink">
              Duplicate product
            </DialogPrimitive.Title>
          </div>

          <p className="text-sm text-ink-soft leading-relaxed mb-4">
            Creates an inactive draft copy with these variants and photos, at
            zero stock. Give it a unique SKU and slug.
          </p>

          {error && (
            <div className="mb-4">
              <InlineNotice tone="error">{error}</InlineNotice>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="dup-sku">New SKU</Label>
              <Input id="dup-sku" value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="dup-slug">New slug</Label>
              <Input
                id="dup-slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <DialogPrimitive.Close asChild>
              <Button type="button" variant="outline" size="sm" disabled={pending}>
                Cancel
              </Button>
            </DialogPrimitive.Close>
            <Button type="button" size="sm" disabled={pending} onClick={handleConfirm}>
              {pending ? "Duplicating…" : "Duplicate"}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
