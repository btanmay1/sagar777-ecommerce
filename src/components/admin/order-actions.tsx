"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Button } from "@/components/ui/button";
import { AdminModal } from "./admin-modal";
import type { OrderDetail } from "@/lib/admin/operations/types";
import {
  acceptOrderAction,
  cancelOrderAction,
  markOrderDeliveredAction,
  markOrderPackedAction,
  markOrderShippedAction,
  rejectOrderAction,
  rejectPaymentAction,
  verifyPaymentAction,
} from "@/app/admin/actions";

type ModalKind = "reject-order" | "cancel-order" | "reject-payment" | "ship" | null;

export function OrderActions({ order }: { order: OrderDetail }) {
  const router = useRouter();
  const [modal, setModal] = React.useState<ModalKind>(null);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const pendingSubmission = order.paymentSubmissions.find((s) => s.status === "SUBMITTED");
  const cancellable: OrderDetail["status"][] = [
    "PENDING_OWNER_APPROVAL",
    "PAYMENT_PENDING",
    "PAYMENT_SUBMITTED",
    "PAYMENT_REJECTED",
  ];

  async function run(action: () => Promise<{ error?: string; success?: boolean }>) {
    setPending(true);
    setError(null);
    const result = await action();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    setModal(null);
    router.refresh();
    return true;
  }

  return (
    <div>
      {error && (
        <p className="mb-3 flex items-start gap-1.5 text-xs text-wine-800">
          <AlertTriangle size={ICON_SIZE.xs} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {order.status === "PENDING_OWNER_APPROVAL" && (
          <>
            <Button size="sm" disabled={pending} onClick={() => run(() => acceptOrderAction(order.id))}>
              Accept order
            </Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => setModal("reject-order")}>
              Reject
            </Button>
          </>
        )}

        {order.status === "PAYMENT_SUBMITTED" && pendingSubmission && (
          <>
            <Button
              size="sm"
              disabled={pending}
              onClick={() => run(() => verifyPaymentAction(pendingSubmission.id))}
            >
              Verify payment
            </Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => setModal("reject-payment")}>
              Reject payment
            </Button>
          </>
        )}

        {order.status === "ORDER_CONFIRMED" && (
          <Button size="sm" disabled={pending} onClick={() => run(() => markOrderPackedAction(order.id))}>
            Mark packed
          </Button>
        )}

        {order.status === "PACKED" && (
          <Button size="sm" disabled={pending} onClick={() => setModal("ship")}>
            Mark shipped
          </Button>
        )}

        {order.status === "SHIPPED" && (
          <Button size="sm" disabled={pending} onClick={() => run(() => markOrderDeliveredAction(order.id))}>
            Mark delivered
          </Button>
        )}

        {cancellable.includes(order.status) && (
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => setModal("cancel-order")}>
            Cancel order
          </Button>
        )}
      </div>

      {modal === "reject-order" && (
        <ReasonModal
          title="Reject order request"
          help="The customer will be notified and reserved stock will be released."
          confirmLabel="Reject order"
          pending={pending}
          onClose={() => setModal(null)}
          onSubmit={(reason) => run(() => rejectOrderAction(order.id, reason))}
        />
      )}

      {modal === "cancel-order" && (
        <ReasonModal
          title="Cancel order"
          help="Reserved stock will be released back to available. This cannot be undone."
          confirmLabel="Cancel order"
          pending={pending}
          onClose={() => setModal(null)}
          onSubmit={(reason) => run(() => cancelOrderAction(order.id, reason))}
        />
      )}

      {modal === "reject-payment" && pendingSubmission && (
        <ReasonModal
          title="Reject payment submission"
          help="Stock stays reserved so the customer can submit a corrected UTR."
          confirmLabel="Reject payment"
          pending={pending}
          onClose={() => setModal(null)}
          onSubmit={(reason) => run(() => rejectPaymentAction(pendingSubmission.id, reason))}
        />
      )}

      {modal === "ship" && (
        <ShipModal
          pending={pending}
          onClose={() => setModal(null)}
          onSubmit={(tracking, carrier) => run(() => markOrderShippedAction(order.id, tracking, carrier))}
        />
      )}
    </div>
  );
}

function ReasonModal({
  title,
  help,
  confirmLabel,
  pending,
  onClose,
  onSubmit,
}: {
  title: string;
  help: string;
  confirmLabel: string;
  pending: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = React.useState("");

  return (
    <AdminModal open onClose={onClose} title={title}>
      <p className="mb-4 text-xs text-ink-soft">{help}</p>
      <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">Reason</label>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
        placeholder="Explain why, for the customer and the audit trail."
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
          {pending ? "Saving…" : confirmLabel}
        </Button>
      </div>
    </AdminModal>
  );
}

function ShipModal({
  pending,
  onClose,
  onSubmit,
}: {
  pending: boolean;
  onClose: () => void;
  onSubmit: (tracking: string, carrier: string) => void;
}) {
  const [tracking, setTracking] = React.useState("");
  const [carrier, setCarrier] = React.useState("");

  return (
    <AdminModal open onClose={onClose} title="Mark shipped">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">
            Tracking number
          </label>
          <input
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-ink-soft">
            Carrier (optional)
          </label>
          <input
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            className="w-full border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-wine-600 focus:outline-none"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={pending || !tracking.trim()}
          onClick={() => onSubmit(tracking, carrier)}
        >
          {pending ? "Saving…" : "Mark shipped"}
        </Button>
      </div>
    </AdminModal>
  );
}
