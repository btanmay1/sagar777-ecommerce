import type { Metadata } from "next";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { getPaymentSubmissions } from "@/lib/admin/operations/queries";
import { EmptyState } from "@/components/admin/empty-state";
import { PaymentActions } from "@/components/admin/payment-actions";
import { PaymentProofButton } from "@/components/admin/payment-proof-button";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Payments — Owner Console" };
export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const filter = view === "all" ? "all" : "pending";
  const submissions = await getPaymentSubmissions(filter);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink">Payments</h1>
        <p className="mt-1 text-sm text-ink-soft">Manual UPI submissions awaiting review</p>
      </div>

      <div className="mb-5 flex gap-2">
        <Link
          href="/admin/payments"
          className={cn(
            "px-3 py-1.5 text-xs uppercase tracking-widest border transition-colors",
            filter === "pending"
              ? "border-wine-600 bg-wine-600 text-shell"
              : "border-ink/15 text-ink-soft hover:border-wine-600 hover:text-wine-600"
          )}
        >
          Awaiting review
        </Link>
        <Link
          href="/admin/payments?view=all"
          className={cn(
            "px-3 py-1.5 text-xs uppercase tracking-widest border transition-colors",
            filter === "all"
              ? "border-wine-600 bg-wine-600 text-shell"
              : "border-ink/15 text-ink-soft hover:border-wine-600 hover:text-wine-600"
          )}
        >
          All submissions
        </Link>
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={filter === "pending" ? "Nothing awaiting review" : "No payment submissions yet"}
          description={
            filter === "pending"
              ? "UTR submissions from customers will land here as soon as they submit payment for an accepted order."
              : "Once customers start submitting UTRs against accepted orders, every submission — reviewed or not — will show up here."
          }
        />
      ) : (
        <div className="sagar-card overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink-soft">
                <th className="px-4 py-3 font-normal">Order</th>
                <th className="px-4 py-3 font-normal">Customer</th>
                <th className="px-4 py-3 font-normal text-right">Amount</th>
                <th className="px-4 py-3 font-normal">UTR</th>
                <th className="px-4 py-3 font-normal">Submitted</th>
                <th className="px-4 py-3 font-normal">Proof</th>
                <th className="px-4 py-3 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub) => (
                <tr key={sub.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${sub.orderId}`}
                      className="text-wine-600 hover:underline underline-offset-4"
                    >
                      {sub.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink">{sub.customerName}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">
                    {formatINR(sub.submittedAmount)}
                    {sub.submittedAmount !== sub.expectedAmount && (
                      <span className="ml-1.5 block text-[11px] text-wine-600">
                        expected {formatINR(sub.expectedAmount)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-soft">{sub.utr}</td>
                  <td className="px-4 py-3 text-ink-soft">{formatDateTime(sub.createdAt)}</td>
                  <td className="px-4 py-3">
                    <PaymentProofButton screenshotPath={sub.screenshotPath} />
                  </td>
                  <td className="px-4 py-3">
                    <PaymentActions submission={sub} />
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
