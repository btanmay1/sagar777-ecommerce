import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { getOrders } from "@/lib/admin/operations/queries";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import { cn, formatINR } from "@/lib/utils";
import type { OrderStatus } from "@/lib/admin/operations/types";

export const metadata: Metadata = { title: "Orders — Owner Console" };
export const dynamic = "force-dynamic";

const FILTERS: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "PENDING_OWNER_APPROVAL" },
  { label: "Payment Pending", value: "PAYMENT_PENDING" },
  { label: "Payment Submitted", value: "PAYMENT_SUBMITTED" },
  { label: "Confirmed", value: "ORDER_CONFIRMED" },
  { label: "Packed", value: "PACKED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rejected", value: "REJECTED" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeFilter = (FILTERS.find((f) => f.value === status)?.value ?? "all") as OrderStatus | "all";

  const orders = await getOrders(activeFilter);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">Orders</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {orders.length} order{orders.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "all" ? "/admin/orders" : `/admin/orders?status=${f.value}`}
            className={cn(
              "px-3 py-1.5 text-xs uppercase tracking-widest border transition-colors",
              activeFilter === f.value
                ? "border-wine-600 bg-wine-600 text-shell"
                : "border-ink/15 text-ink-soft hover:border-wine-600 hover:text-wine-600"
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders here yet"
          description="Orders customers request will show up here as soon as they come in, filtered by whichever status you select above."
        />
      ) : (
        <div className="sagar-card overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
                <th className="px-4 py-3 font-normal">Order</th>
                <th className="px-4 py-3 font-normal">Customer</th>
                <th className="px-4 py-3 font-normal text-right">Items</th>
                <th className="px-4 py-3 font-normal text-right">Amount</th>
                <th className="px-4 py-3 font-normal">Date</th>
                <th className="px-4 py-3 font-normal">Payment</th>
                <th className="px-4 py-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-ink/5 last:border-0 hover:bg-shell-deep/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-wine-600 hover:underline underline-offset-4"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink">{order.customerName}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{order.itemCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">{formatINR(order.total)}</td>
                  <td className="px-4 py-3 text-ink-soft">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
