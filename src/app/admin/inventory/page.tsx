import type { Metadata } from "next";
import { getInventoryList } from "@/lib/admin/operations/queries";
import { InventoryTable } from "@/components/admin/inventory-table";

export const metadata: Metadata = { title: "Inventory — Owner Console" };
export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const rows = await getInventoryList();
  const lowStock = rows.filter((r) => r.stockStatus === "low_stock").length;
  const outOfStock = rows.filter((r) => r.stockStatus === "out_of_stock").length;

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">Inventory</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {rows.length} variant{rows.length === 1 ? "" : "s"}
            {lowStock > 0 && <> · {lowStock} low stock</>}
            {outOfStock > 0 && <> · {outOfStock} out of stock</>}
          </p>
        </div>
      </div>

      <InventoryTable rows={rows} />
    </div>
  );
}
