import { Badge } from "@/components/ui/badge";
import type { OrderStatus, PaymentStatusLabel } from "@/lib/admin/operations/types";

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_OWNER_APPROVAL: "Pending",
  REJECTED: "Rejected",
  PAYMENT_PENDING: "Payment Pending",
  PAYMENT_SUBMITTED: "Payment Submitted",
  PAYMENT_REJECTED: "Payment Rejected",
  ORDER_CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const ORDER_STATUS_VARIANT: Record<OrderStatus, "gold" | "wine" | "outline" | "muted" | "ink" | "emerald"> = {
  PENDING_OWNER_APPROVAL: "gold",
  REJECTED: "muted",
  PAYMENT_PENDING: "gold",
  PAYMENT_SUBMITTED: "wine",
  PAYMENT_REJECTED: "muted",
  ORDER_CONFIRMED: "emerald",
  PACKED: "ink",
  SHIPPED: "ink",
  DELIVERED: "emerald",
  CANCELLED: "muted",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={ORDER_STATUS_VARIANT[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABEL[status];
}

const PAYMENT_STATUS_VARIANT: Record<PaymentStatusLabel, "gold" | "wine" | "outline" | "muted" | "ink" | "emerald"> = {
  "Not applicable": "outline",
  "Awaiting payment": "gold",
  Submitted: "wine",
  Rejected: "muted",
  Paid: "emerald",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatusLabel }) {
  return <Badge variant={PAYMENT_STATUS_VARIANT[status]}>{status}</Badge>;
}
