import { createClient } from "@/lib/supabase/server";
import type {
  DashboardStats,
  InventoryRow,
  OrderAddress,
  OrderDetail,
  OrderItemRow,
  OrderListRow,
  OrderStatus,
  OrderStatusHistoryRow,
  PaymentStatusLabel,
  PaymentSubmissionRow,
  StockStatus,
} from "./types";

/**
 * All owner-console reads go through here, using the same RLS-scoped
 * server client every other page uses (src/lib/supabase/server.ts) — never
 * the service-role client. Owners can already SELECT every row these
 * queries touch because of the `_select_owner_all` policies added in
 * migrations 0002/0006/0007: the database is the real boundary, this file
 * just shapes what comes back.
 */

const CONFIRMED_STATUSES: OrderStatus[] = [
  "ORDER_CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
];

function stockStatus(available: number, threshold: number): StockStatus {
  if (available <= 0) return "out_of_stock";
  if (available <= threshold) return "low_stock";
  return "in_stock";
}

function paymentStatusFor(status: OrderStatus): PaymentStatusLabel {
  switch (status) {
    case "PAYMENT_PENDING":
      return "Awaiting payment";
    case "PAYMENT_SUBMITTED":
      return "Submitted";
    case "PAYMENT_REJECTED":
      return "Rejected";
    case "ORDER_CONFIRMED":
    case "PACKED":
    case "SHIPPED":
    case "DELIVERED":
      return "Paid";
    default:
      return "Not applicable";
  }
}

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

type RawInventoryVariant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  product_id: string;
  products: { name: string } | { name: string }[] | null;
  inventory: { available: number; reserved: number; sold: number; low_stock_threshold: number } | { available: number; reserved: number; sold: number; low_stock_threshold: number }[] | null;
};

export async function getInventoryList(): Promise<InventoryRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("product_variants")
    .select(
      `id, sku, size, color, product_id,
       products ( name ),
       inventory ( available, reserved, sold, low_stock_threshold )`
    )
    .order("product_id", { ascending: true });

  if (error) throw error;

  const rows = (data ?? []) as unknown as RawInventoryVariant[];

  return rows.map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products;
    const inv = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
    const available = inv?.available ?? 0;
    const reserved = inv?.reserved ?? 0;
    const sold = inv?.sold ?? 0;
    const threshold = inv?.low_stock_threshold ?? 3;

    return {
      variantId: row.id,
      productId: row.product_id,
      productName: product?.name ?? "Untitled product",
      size: row.size,
      color: row.color,
      sku: row.sku,
      available,
      reserved,
      sold,
      lowStockThreshold: threshold,
      stockStatus: stockStatus(available, threshold),
    };
  });
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

type RawOrderListRow = {
  id: string;
  order_number: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  addresses: { full_name: string; phone: string } | { full_name: string; phone: string }[] | null;
  order_items: { id: string }[] | null;
};

export async function getOrders(status?: OrderStatus | "all"): Promise<OrderListRow[]> {
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      `id, order_number, status, total, created_at,
       addresses ( full_name, phone ),
       order_items ( id )`
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as unknown as RawOrderListRow[];

  return rows.map((row) => {
    const address = Array.isArray(row.addresses) ? row.addresses[0] : row.addresses;
    return {
      id: row.id,
      orderNumber: row.order_number,
      customerName: address?.full_name ?? "Unknown customer",
      customerPhone: address?.phone ?? "—",
      itemCount: row.order_items?.length ?? 0,
      total: Number(row.total),
      status: row.status,
      paymentStatus: paymentStatusFor(row.status),
      createdAt: row.created_at,
    };
  });
}

type RawOrderDetail = {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  discount_total: number;
  total: number;
  rejection_reason: string | null;
  tracking_number: string | null;
  carrier: string | null;
  requested_at: string;
  addresses:
    | { full_name: string; phone: string; line1: string; line2: string | null; city: string; state: string; pincode: string }
    | { full_name: string; phone: string; line1: string; line2: string | null; city: string; state: string; pincode: string }[]
    | null;
  order_items: {
    id: string;
    product_name_snapshot: string;
    sku_snapshot: string;
    size_snapshot: string | null;
    color_snapshot: string | null;
    unit_price: number;
    quantity: number;
    line_total: number;
  }[] | null;
  order_status_history: {
    id: string;
    from_status: OrderStatus | null;
    to_status: OrderStatus;
    note: string | null;
    created_at: string;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  }[] | null;
  payment_requests:
    | { amount: number; upi_id: string; expires_at: string | null }
    | { amount: number; upi_id: string; expires_at: string | null }[]
    | null;
  payment_submissions: {
    id: string;
    utr: string;
    submitted_amount: number;
    screenshot_path: string | null;
    status: "SUBMITTED" | "VERIFIED" | "REJECTED";
    created_at: string;
    verified_at: string | null;
    rejection_reason: string | null;
  }[] | null;
};

export async function getOrderDetail(orderId: string): Promise<OrderDetail | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, subtotal, shipping_fee, discount_total, total,
       rejection_reason, tracking_number, carrier, requested_at,
       addresses ( full_name, phone, line1, line2, city, state, pincode ),
       order_items ( id, product_name_snapshot, sku_snapshot, size_snapshot, color_snapshot, unit_price, quantity, line_total ),
       order_status_history ( id, from_status, to_status, note, created_at, profiles ( full_name ) ),
       payment_requests ( amount, upi_id, expires_at ),
       payment_submissions ( id, utr, submitted_amount, screenshot_path, status, created_at, verified_at, rejection_reason )`
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as RawOrderDetail;
  const address = Array.isArray(row.addresses) ? row.addresses[0] : row.addresses;
  const paymentRequest = Array.isArray(row.payment_requests) ? row.payment_requests[0] : row.payment_requests;

  const items: OrderItemRow[] = (row.order_items ?? []).map((item) => ({
    id: item.id,
    productName: item.product_name_snapshot,
    sku: item.sku_snapshot,
    size: item.size_snapshot,
    color: item.color_snapshot,
    unitPrice: Number(item.unit_price),
    quantity: item.quantity,
    lineTotal: Number(item.line_total),
  }));

  const statusHistory: OrderStatusHistoryRow[] = (row.order_status_history ?? [])
    .map((h) => {
      const changedBy = Array.isArray(h.profiles) ? h.profiles[0] : h.profiles;
      return {
        id: h.id,
        fromStatus: h.from_status,
        toStatus: h.to_status,
        note: h.note,
        changedByName: changedBy?.full_name ?? null,
        createdAt: h.created_at,
      };
    })
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const paymentSubmissions: PaymentSubmissionRow[] = (row.payment_submissions ?? [])
    .map((s) => ({
      id: s.id,
      orderId: row.id,
      orderNumber: row.order_number,
      customerName: address?.full_name ?? "Unknown customer",
      utr: s.utr,
      submittedAmount: Number(s.submitted_amount),
      expectedAmount: paymentRequest ? Number(paymentRequest.amount) : Number(row.total),
      screenshotPath: s.screenshot_path,
      status: s.status,
      createdAt: s.created_at,
      verifiedAt: s.verified_at,
      rejectionReason: s.rejection_reason,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const addr: OrderAddress = address
    ? {
        fullName: address.full_name,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      }
    : { fullName: "Unknown", phone: "—", line1: "—", line2: null, city: "—", state: "—", pincode: "—" };

  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    discountTotal: Number(row.discount_total),
    total: Number(row.total),
    rejectionReason: row.rejection_reason,
    trackingNumber: row.tracking_number,
    carrier: row.carrier,
    requestedAt: row.requested_at,
    address: addr,
    items,
    statusHistory,
    paymentRequest: paymentRequest
      ? { amount: Number(paymentRequest.amount), upiId: paymentRequest.upi_id, expiresAt: paymentRequest.expires_at }
      : null,
    paymentSubmissions,
  };
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

type RawPaymentSubmission = {
  id: string;
  order_id: string;
  utr: string;
  submitted_amount: number;
  screenshot_path: string | null;
  status: "SUBMITTED" | "VERIFIED" | "REJECTED";
  created_at: string;
  verified_at: string | null;
  rejection_reason: string | null;
  orders:
    | { order_number: string; total: number; addresses: { full_name: string } | { full_name: string }[] | null }
    | { order_number: string; total: number; addresses: { full_name: string } | { full_name: string }[] | null }[]
    | null;
};

export async function getPaymentSubmissions(
  filter: "pending" | "all" = "pending"
): Promise<PaymentSubmissionRow[]> {
  const supabase = await createClient();

  let query = supabase
    .from("payment_submissions")
    .select(
      `id, order_id, utr, submitted_amount, screenshot_path, status, created_at, verified_at, rejection_reason,
       orders ( order_number, total, addresses ( full_name ) )`
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (filter === "pending") {
    query = query.eq("status", "SUBMITTED");
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as unknown as RawPaymentSubmission[];

  return rows.map((row) => {
    const order = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    const address = order ? (Array.isArray(order.addresses) ? order.addresses[0] : order.addresses) : null;

    return {
      id: row.id,
      orderId: row.order_id,
      orderNumber: order?.order_number ?? "—",
      customerName: address?.full_name ?? "Unknown customer",
      utr: row.utr,
      submittedAmount: Number(row.submitted_amount),
      expectedAmount: order ? Number(order.total) : Number(row.submitted_amount),
      screenshotPath: row.screenshot_path,
      status: row.status,
      createdAt: row.created_at,
      verifiedAt: row.verified_at,
      rejectionReason: row.rejection_reason,
    };
  });
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [pendingCount, paymentPendingCount, confirmedCount, revenueRows, inventoryRows, recentOrders] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "PENDING_OWNER_APPROVAL"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "PAYMENT_PENDING"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .in("status", CONFIRMED_STATUSES),
      supabase.from("orders").select("total").in("status", CONFIRMED_STATUSES),
      supabase.from("inventory").select("available, low_stock_threshold"),
      getOrders("all"),
    ]);

  if (pendingCount.error) throw pendingCount.error;
  if (paymentPendingCount.error) throw paymentPendingCount.error;
  if (confirmedCount.error) throw confirmedCount.error;
  if (revenueRows.error) throw revenueRows.error;
  if (inventoryRows.error) throw inventoryRows.error;

  const revenue = (revenueRows.data ?? []).reduce((sum, r) => sum + Number(r.total), 0);
  const lowStockCount = (inventoryRows.data ?? []).filter(
    (r) => Number(r.available) <= Number(r.low_stock_threshold)
  ).length;

  return {
    pendingRequests: pendingCount.count ?? 0,
    paymentPending: paymentPendingCount.count ?? 0,
    confirmedOrders: confirmedCount.count ?? 0,
    revenue,
    lowStockCount,
    recentOrders: recentOrders.slice(0, 10),
  };
}
