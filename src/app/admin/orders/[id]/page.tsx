import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOrderDetail } from "@/lib/admin/operations/queries";
import { OrderStatusBadge, orderStatusLabel } from "@/components/admin/status-badge";
import { OrderActions } from "@/components/admin/order-actions";
import { PaymentProofButton } from "@/components/admin/payment-proof-button";
import { formatINR } from "@/lib/utils";
import { ICON_SIZE } from "@/lib/design-tokens";

export const metadata: Metadata = { title: "Order — Owner Console" };
export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderDetail(id);

  if (!order) notFound();

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-wine-600"
      >
        <ArrowLeft size={ICON_SIZE.xs} /> Back to orders
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink-soft">Requested {formatDateTime(order.requestedAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mb-6 sagar-card p-5">
        <p className="sagar-eyebrow mb-3">Owner actions</p>
        <OrderActions order={order} />
        {order.rejectionReason && (
          <p className="mt-4 text-sm text-ink-soft">
            <span className="text-ink">Note:</span> {order.rejectionReason}
          </p>
        )}
        {order.trackingNumber && (
          <p className="mt-2 text-sm text-ink-soft">
            <span className="text-ink">Tracking:</span> {order.trackingNumber}
            {order.carrier ? ` (${order.carrier})` : ""}
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <section className="sagar-card p-5">
            <p className="sagar-eyebrow mb-4">Items</p>
            <div className="divide-y divide-ink/5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="text-ink">{item.productName}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {item.sku} {[item.size, item.color].filter(Boolean).length > 0 && "· "}
                      {[item.size, item.color].filter(Boolean).join(" / ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-ink-soft">
                      {item.quantity} × {formatINR(item.unitPrice)}
                    </p>
                    <p className="text-ink tabular-nums">{formatINR(item.lineTotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}
                </span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-ink-soft">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-ink/10 pt-1.5 text-ink">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="sagar-card p-5">
            <p className="sagar-eyebrow mb-4">Status history</p>
            <ol className="space-y-3">
              {order.statusHistory.map((h) => (
                <li key={h.id} className="flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="text-ink">{orderStatusLabel(h.toStatus)}</p>
                    {h.note && <p className="mt-0.5 text-xs text-ink-soft">{h.note}</p>}
                  </div>
                  <div className="shrink-0 text-right text-xs text-ink-soft">
                    <p>{formatDateTime(h.createdAt)}</p>
                    {h.changedByName && <p>{h.changedByName}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {order.paymentSubmissions.length > 0 && (
            <section className="sagar-card p-5">
              <p className="sagar-eyebrow mb-4">Payment submissions</p>
              <div className="divide-y divide-ink/5">
                {order.paymentSubmissions.map((sub) => (
                  <div key={sub.id} className="py-3 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-ink">UTR: {sub.utr}</p>
                      <span className="text-xs uppercase tracking-widest text-ink-soft">{sub.status}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                      <span>
                        Submitted {formatDateTime(sub.createdAt)} · {formatINR(sub.submittedAmount)}
                        {sub.submittedAmount !== sub.expectedAmount && (
                          <span className="ml-1.5 text-wine-600">
                            (expected {formatINR(sub.expectedAmount)})
                          </span>
                        )}
                      </span>
                      <PaymentProofButton screenshotPath={sub.screenshotPath} />
                    </div>
                    {sub.rejectionReason && (
                      <p className="mt-1 text-xs text-ink-soft">Rejected: {sub.rejectionReason}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="sagar-card p-5">
            <p className="sagar-eyebrow mb-3">Shipping address</p>
            <div className="text-sm text-ink-soft leading-relaxed">
              <p className="text-ink">{order.address.fullName}</p>
              <p>{order.address.phone}</p>
              <p className="mt-2">{order.address.line1}</p>
              {order.address.line2 && <p>{order.address.line2}</p>}
              <p>
                {order.address.city}, {order.address.state} {order.address.pincode}
              </p>
            </div>
          </section>

          {order.paymentRequest && (
            <section className="sagar-card p-5">
              <p className="sagar-eyebrow mb-3">Payment instructions issued</p>
              <div className="space-y-1 text-sm text-ink-soft">
                <p>
                  <span className="text-ink">Amount:</span> {formatINR(order.paymentRequest.amount)}
                </p>
                <p>
                  <span className="text-ink">UPI ID:</span> {order.paymentRequest.upiId}
                </p>
                {order.paymentRequest.expiresAt && (
                  <p>
                    <span className="text-ink">Expires:</span>{" "}
                    {formatDateTime(order.paymentRequest.expiresAt)}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
