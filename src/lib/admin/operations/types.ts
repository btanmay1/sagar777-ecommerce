/**
 * Normalized shapes the owner console works with, decoupled from
 * Supabase's raw nested-select response shape — same pattern as
 * src/lib/catalog/types.ts. src/lib/admin/queries.ts maps database rows
 * into these; nothing outside that file should touch the raw shape.
 */

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface InventoryRow {
  variantId: string;
  productId: string;
  productName: string;
  size: string | null;
  color: string | null;
  sku: string;
  available: number;
  reserved: number;
  sold: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
}

export type OrderStatus =
  | "PENDING_OWNER_APPROVAL"
  | "REJECTED"
  | "PAYMENT_PENDING"
  | "PAYMENT_SUBMITTED"
  | "PAYMENT_REJECTED"
  | "ORDER_CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatusLabel =
  | "Not applicable"
  | "Awaiting payment"
  | "Submitted"
  | "Rejected"
  | "Paid";

export interface OrderListRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  itemCount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatusLabel;
  createdAt: string;
}

export interface OrderItemRow {
  id: string;
  productName: string;
  sku: string;
  size: string | null;
  color: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusHistoryRow {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  changedByName: string | null;
  createdAt: string;
}

export interface OrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
}

export interface PaymentSubmissionRow {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  utr: string;
  submittedAmount: number;
  expectedAmount: number;
  screenshotPath: string | null;
  status: "SUBMITTED" | "VERIFIED" | "REJECTED";
  createdAt: string;
  verifiedAt: string | null;
  rejectionReason: string | null;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  discountTotal: number;
  total: number;
  rejectionReason: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  requestedAt: string;
  address: OrderAddress;
  items: OrderItemRow[];
  statusHistory: OrderStatusHistoryRow[];
  paymentRequest: { amount: number; upiId: string; expiresAt: string | null } | null;
  paymentSubmissions: PaymentSubmissionRow[];
}

export interface DashboardStats {
  pendingRequests: number;
  paymentPending: number;
  confirmedOrders: number;
  revenue: number;
  lowStockCount: number;
  recentOrders: OrderListRow[];
}
