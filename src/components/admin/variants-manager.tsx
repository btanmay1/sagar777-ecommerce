"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Minus } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { InlineNotice } from "./inline-notice";
import { ConfirmDialog } from "./confirm-dialog";
import {
  createVariant,
  updateVariant,
  deleteVariant,
  adjustVariantStock,
  type AdminActionState,
} from "@/lib/admin/products/actions";
import type { AdminVariant } from "@/lib/admin/products/types";

const initialState: AdminActionState = {};

const stockBadge: Record<AdminVariant["stockStatus"], { label: string; variant: "wine" | "gold" | "emerald" }> = {
  out_of_stock: { label: "Out of stock", variant: "wine" },
  low_stock: { label: "Low stock", variant: "gold" },
  in_stock: { label: "In stock", variant: "emerald" },
};

function StockAdjuster({ variantId, productId }: { variantId: string; productId: string }) {
  const [amount, setAmount] = useState("1");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function apply(sign: 1 | -1) {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) {
      setError("Enter a positive number");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await adjustVariantStock(variantId, productId, sign * n, "Owner stock adjustment");
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Decrease stock"
          disabled={pending}
          onClick={() => apply(-1)}
          className="h-7 w-7 flex items-center justify-center border border-ink/20 text-ink-soft hover:border-wine-600 hover:text-wine-600 disabled:opacity-50"
        >
          <Minus size={ICON_SIZE.xs} />
        </button>
        <Input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-16 px-2 py-1.5 text-center"
          inputMode="numeric"
        />
        <button
          type="button"
          aria-label="Increase stock"
          disabled={pending}
          onClick={() => apply(1)}
          className="h-7 w-7 flex items-center justify-center border border-ink/20 text-ink-soft hover:border-wine-600 hover:text-wine-600 disabled:opacity-50"
        >
          <Plus size={ICON_SIZE.xs} />
        </button>
      </div>
      {error && <p className="text-[11px] text-wine-800">{error}</p>}
    </div>
  );
}

function VariantRow({
  variant,
  productId,
  onDeleted,
}: {
  variant: AdminVariant;
  productId: string;
  onDeleted: () => void;
}) {
  const [isActive, setIsActive] = useState(variant.isActive);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const router = useRouter();

  function toggleActive(next: boolean) {
    setIsActive(next);
    startTransition(async () => {
      const fd = new FormData();
      fd.set("sku", variant.sku);
      fd.set("size", variant.size ?? "");
      fd.set("color", variant.color ?? "");
      if (next) fd.set("isActive", "on");
      const result = await updateVariant(variant.id, productId, fd);
      if (result?.error) {
        setError(result.error);
        setIsActive(!next);
      } else {
        router.refresh();
      }
    });
  }

  async function confirmDelete() {
    setDeletePending(true);
    const result = await deleteVariant(variant.id, productId);
    setDeletePending(false);
    setConfirmOpen(false);
    if (result.error) setError(result.error);
    else onDeleted();
  }

  return (
    <>
      <tr className="border-b border-ink/5 last:border-b-0">
        <td className="px-4 py-3 font-mono text-xs text-ink-soft">{variant.sku}</td>
        <td className="px-4 py-3 text-ink">{variant.size || "—"}</td>
        <td className="px-4 py-3 text-ink">{variant.color || "—"}</td>
        <td className="px-4 py-3">
          <StockAdjuster variantId={variant.id} productId={productId} />
        </td>
        <td className="px-4 py-3">
          <Badge variant={stockBadge[variant.stockStatus].variant}>
            {stockBadge[variant.stockStatus].label}
          </Badge>
          <div className="text-xs text-ink-soft mt-1">
            {variant.available} avail · {variant.reserved} held · {variant.sold} sold
          </div>
        </td>
        <td className="px-4 py-3">
          <Switch checked={isActive} onCheckedChange={toggleActive} disabled={pending} aria-label="Variant active" />
        </td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            aria-label="Delete variant"
            title="Delete"
            onClick={() => setConfirmOpen(true)}
            className="p-2 text-ink-soft hover:text-wine-600 transition-colors"
          >
            <Trash2 size={ICON_SIZE.sm} />
          </button>
        </td>
      </tr>
      {error && (
        <tr>
          <td colSpan={7} className="px-4 pb-3">
            <InlineNotice tone="error">{error}</InlineNotice>
          </td>
        </tr>
      )}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this variant?"
        description={`Removes the ${variant.size || ""} ${variant.color || ""} variant (${variant.sku}) and its stock record. Variants with order history can't be deleted — deactivate instead.`}
        confirmLabel="Delete"
        pending={deletePending}
        onConfirm={confirmDelete}
      />
    </>
  );
}

export function VariantsManager({
  productId,
  variants,
}: {
  productId: string;
  variants: AdminVariant[];
}) {
  const boundCreate = createVariant.bind(null, productId);
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    boundCreate,
    initialState
  );
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const router = useRouter();
  const localVariants = variants.filter((v) => !deletedIds.has(v.id));

  return (
    <section className="border border-ink/10 bg-white/40 p-6">
      <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-1">Variants</h2>
      <p className="text-sm text-ink-soft mb-5">Size and color combinations, each with its own SKU and stock.</p>

      {localVariants.length > 0 && (
        <div className="border border-ink/10 overflow-x-auto mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
                <th className="px-4 py-3 font-normal">SKU</th>
                <th className="px-4 py-3 font-normal">Size</th>
                <th className="px-4 py-3 font-normal">Color</th>
                <th className="px-4 py-3 font-normal">Adjust stock</th>
                <th className="px-4 py-3 font-normal">Status</th>
                <th className="px-4 py-3 font-normal">Active</th>
                <th className="px-4 py-3 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {localVariants.map((v) => (
                <VariantRow
                  key={v.id}
                  variant={v}
                  productId={productId}
                  onDeleted={() => {
                    setDeletedIds((prev) => new Set(prev).add(v.id));
                    router.refresh();
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form action={formAction} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end border-t border-ink/10 pt-5">
        {state.error && (
          <div className="col-span-2 md:col-span-5">
            <InlineNotice tone="error">{state.error}</InlineNotice>
          </div>
        )}
        {state.success && (
          <div className="col-span-2 md:col-span-5">
            <InlineNotice tone="success">{state.success}</InlineNotice>
          </div>
        )}

        <div className="col-span-2 md:col-span-1">
          <label className="block text-xs uppercase tracking-widest text-ink-soft mb-2" htmlFor="v-sku">
            SKU
          </label>
          <Input id="v-sku" name="sku" placeholder="Auto-generated if blank" invalid={!!state.fieldErrors?.sku} />
          {state.fieldErrors?.sku && <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.sku}</p>}
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink-soft mb-2" htmlFor="v-size">
            Size
          </label>
          <Input id="v-size" name="size" placeholder="M" />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink-soft mb-2" htmlFor="v-color">
            Color
          </label>
          <Input id="v-color" name="color" placeholder="Maroon" />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink-soft mb-2" htmlFor="v-stock">
            Initial stock
          </label>
          <Input id="v-stock" name="initialStock" type="number" min="0" defaultValue="0" />
        </div>
        <Button type="submit" disabled={pending} size="sm">
          {pending ? "Adding…" : (
            <>
              <Plus size={ICON_SIZE.xs} /> Add variant
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
