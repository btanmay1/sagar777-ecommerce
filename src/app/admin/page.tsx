import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { getDashboardStats } from "@/lib/admin/operations/queries";
import { StatCard } from "@/components/admin/stat-card";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import { ReleaseReservationsButton } from "@/components/admin/release-reservations-button";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview — Owner Console" };
export const dynamic = "force-dynamic";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminOverviewPage() {
  const stats = await getDashboardStats();

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">Overview</h1>
        <ReleaseReservationsButton />
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Pending Requests" value={String(stats.pendingRequests)} hint="Awaiting your review" />
        <StatCard label="Payment Pending" value={String(stats.paymentPending)} hint="Accepted, awaiting UTR" />
        <StatCard label="Confirmed Orders" value={String(stats.confirmedOrders)} hint="Confirmed through delivered" />
        <StatCard label="Revenue" value={formatINR(stats.revenue)} hint="From confirmed orders" />
        <StatCard
          label="Low Stock"
          value={String(stats.lowStockCount)}
          hint="Variants at or under threshold"
          tone={stats.lowStockCount > 0 ? "warning" : "default"}
        />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="sagar-eyebrow">Recent orders</p>
        <Link href="/admin/orders" className="text-xs text-wine-600 hover:underline underline-offset-4">
          View all
        </Link>
      </div>

      {stats.recentOrders.length === 0 ? (
        <EmptyState
          icon={LayoutDashboard}
          title="No orders yet"
          description="Once customers start requesting orders from the storefront, they'll appear here with their status and value."
        />
      ) : (
        <div className="sagar-card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
                <th className="px-4 py-3 font-normal">Order</th>
                <th className="px-4 py-3 font-normal">Customer</th>
                <th className="px-4 py-3 font-normal text-right">Amount</th>
                <th className="px-4 py-3 font-normal">Date</th>
                <th className="px-4 py-3 font-normal">Payment</th>
                <th className="px-4 py-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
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
