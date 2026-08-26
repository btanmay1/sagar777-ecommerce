"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Button } from "@/components/ui/button";
import { AdminModal } from "./admin-modal";
import { rejectPaymentAction, verifyPaymentAction } from "@/app/admin/actions";
import type { PaymentSubmissionRow } from "@/lib/admin/operations/types";

export function PaymentActions({ submission }: { submission: PaymentSubmissionRow }) {
  const router = useRouter();
  const [rejecting, setRejecting] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (submission.status !== "SUBMITTED") {
    return <span className="text-xs text-ink-soft">{submission.status === "VERIFIED" ? "Verified" : "Rejected"}</span>;
  }

  async function handleVerify() {
    setPending(true);
    setError(null);
    const result = await verifyPaymentAction(submission.id);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {error && (
        <p className="flex items-center gap-1 text-[11px] text-wine-800">
          <AlertTriangle size={ICON_SIZE.xs} />
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3 text-xs">
        <button
          className="text-ink-soft hover:text-wine-600 underline underline-offset-4 disabled:opacity-50"
          disabled={pending}
          onClick={handleVerify}
        >
          Verify
        </button>
        <button
          className="text-ink-soft hover:text-wine-600 underline underline-offset-4 disabled:opacity-50"
          disabled={pending}
          onClick={() => setRejecting(true)}
        >
          Reject
        </button>
      </div>

      {rejecting && (
        <RejectModal
          pending={pending}
          onClose={() => setRejecting(false)}
          onSubmit={async (reason) => {
            setPending(true);
            setError(null);
            const result = await rejectPaymentAction(submission.id, reason);
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            setRejecting(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function RejectModal({
  pending,
  onClose,
  onSubmit,
}: {
  pending: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = React.useState("");

  return (
    <AdminModal open onClose={onClose} title="Reject payment submission">
      <p className="mb-4 text-xs text-ink-soft">
        Stock stays reserved so the customer can submit a corrected UTR.
      </p>
      <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">Reason</label>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
        placeholder="e.g. UTR does not match any received payment"
      />
      <div className="mt-4 flex justify-end gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={pending || !reason.trim()}
          onClick={() => onSubmit(reason)}
        >
          {pending ? "Saving…" : "Reject payment"}
        </Button>
      </div>
    </AdminModal>
  );
}
