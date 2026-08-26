"use client";

import * as React from "react";
import { AlertTriangle, PackageX } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminModal } from "./admin-modal";
import { adjustStockAction } from "@/app/admin/actions";
import type { InventoryRow, StockStatus } from "@/lib/admin/operations/types";
import { EmptyState } from "./empty-state";

const STOCK_BADGE: Record<StockStatus, { variant: "emerald" | "gold" | "muted"; label: string }> = {
  in_stock: { variant: "emerald", label: "In stock" },
  low_stock: { variant: "gold", label: "Low stock" },
  out_of_stock: { variant: "muted", label: "Out of stock" },
};

type ActionType = "ADD" | "REMOVE" | "ADJUST";

const ACTION_COPY: Record<ActionType, { title: string; verb: string; noteRequired: boolean; help: string }> = {
  ADD: {
    title: "Add stock",
    verb: "Add",
    noteRequired: false,
    help: "Increases available stock — e.g. new stock arrived from a supplier.",
  },
  REMOVE: {
    title: "Remove stock",
    verb: "Remove",
    noteRequired: true,
    help: "Decreases available stock — e.g. damaged, lost, or given away. A reason is required.",
  },
  ADJUST: {
    title: "Adjust stock",
    verb: "Apply adjustment",
    noteRequired: true,
    help: "Corrects a miscount in either direction. Enter the difference (e.g. -2 or 5). A reason is required.",
  },
};

export function InventoryTable({ rows }: { rows: InventoryRow[] }) {
  const [activeRow, setActiveRow] = React.useState<InventoryRow | null>(null);
  const [activeAction, setActiveAction] = React.useState<ActionType | null>(null);

  function openAction(row: InventoryRow, action: ActionType) {
    setActiveRow(row);
    setActiveAction(action);
  }

  function close() {
    setActiveRow(null);
    setActiveAction(null);
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={PackageX}
        title="No product variants yet"
        description="Once products with variants exist in the catalog, their stock levels and actions will appear here."
      />
    );
  }

  return (
    <>
      <div className="sagar-card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
              <th className="px-4 py-3 font-normal">Product</th>
              <th className="px-4 py-3 font-normal">Variant</th>
              <th className="px-4 py-3 font-normal">SKU</th>
              <th className="px-4 py-3 font-normal text-right">Available</th>
              <th className="px-4 py-3 font-normal text-right">Reserved</th>
              <th className="px-4 py-3 font-normal text-right">Sold</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const badge = STOCK_BADGE[row.stockStatus];
              return (
                <tr key={row.variantId} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3 text-ink">{row.productName}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {[row.size, row.color].filter(Boolean).join(" / ") || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-soft">{row.sku}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">{row.available}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{row.reserved}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{row.sold}</td>
                  <td className="px-4 py-3">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3 text-xs">
                      <button
                        className="text-ink-soft hover:text-wine-600 underline underline-offset-4"
                        onClick={() => openAction(row, "ADD")}
                      >
                        Add
                      </button>
                      <button
                        className="text-ink-soft hover:text-wine-600 underline underline-offset-4"
                        onClick={() => openAction(row, "REMOVE")}
                      >
                        Remove
                      </button>
                      <button
                        className="text-ink-soft hover:text-wine-600 underline underline-offset-4"
                        onClick={() => openAction(row, "ADJUST")}
                      >
                        Adjust
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {activeRow && activeAction && (
        <StockActionModal row={activeRow} action={activeAction} onClose={close} />
      )}
    </>
  );
}

function StockActionModal({
  row,
  action,
  onClose,
}: {
  row: InventoryRow;
  action: ActionType;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = React.useState("");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const copy = ACTION_COPY[action];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const qtyNum = Number(quantity);
    if (!quantity || Number.isNaN(qtyNum) || qtyNum === 0) {
      setError("Enter a non-zero quantity.");
      return;
    }
    if (action !== "ADJUST" && qtyNum < 0) {
      setError("Enter a positive quantity.");
      return;
    }
    if (copy.noteRequired && !note.trim()) {
      setError("A reason is required for this action.");
      return;
    }

    setPending(true);
    const result = await adjustStockAction(
      row.variantId,
      action,
      action === "REMOVE" ? Math.abs(qtyNum) : qtyNum,
      note
    );
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  }

  return (
    <AdminModal open onClose={onClose} title={copy.title}>
      <div className="mb-4 text-sm text-ink-soft">
        <p className="text-ink">
          {row.productName}
          {row.size || row.color ? ` — ${[row.size, row.color].filter(Boolean).join(" / ")}` : ""}
        </p>
        <p className="mt-1 text-xs">
          Currently <span className="text-ink tabular-nums">{row.available}</span> available.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">
            {action === "ADJUST" ? "Adjustment (+/-)" : "Quantity"}
          </label>
          <input
            type="number"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={action === "ADJUST" ? "e.g. -2" : "e.g. 10"}
            className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">
            Note {copy.noteRequired ? "(required)" : "(optional)"}
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
            placeholder={copy.help}
          />
        </div>

        {error && (
          <p className="flex items-start gap-1.5 text-xs text-wine-800">
            <AlertTriangle size={ICON_SIZE.xs} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : copy.verb}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}
