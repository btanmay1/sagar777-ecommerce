/**
 * Payment abstraction (spec section 12). Checkout/order code depends only
 * on this interface, never on `ManualUPIPayment` directly, so a real
 * gateway (Razorpay etc.) can be added later without touching checkout.
 *
 * Money amounts are always in paise-free rupees as a number with 2 decimal
 * places, matching the `numeric(10,2)` columns in Postgres — never a float
 * from an untrusted source. Every amount here is computed server-side by
 * the database functions in supabase/migrations/0009_*.sql; nothing in
 * this file trusts a client-supplied total.
 */

export interface PaymentInstructions {
  method: "MANUAL_UPI" | "RAZORPAY";
  orderId: string;
  amount: number;
  /** Only present for MANUAL_UPI. */
  upiId?: string;
  /** Only present for gateway methods once implemented. */
  checkoutUrl?: string;
}

export interface PaymentVerificationResult {
  verified: boolean;
  reason?: string;
}

/**
 * Implemented today by ManualUpiPayment (manual-upi.ts). A future
 * RazorpayPayment implementation would satisfy the same interface —
 * createPaymentInstructions() returns a checkout URL/order instead of a
 * UPI ID, and verifyPayment() calls Razorpay's API/webhook signature
 * check instead of requiring an owner's manual click.
 */
export interface PaymentService {
  createPaymentInstructions(orderId: string, amount: number): Promise<PaymentInstructions>;

  /**
   * For MANUAL_UPI this deliberately always returns { verified: false } —
   * see manual-upi.ts. A gateway implementation would do real verification
   * here (signature check, API call), but even then the order should only
   * move to ORDER_CONFIRMED via the same verify_payment() RPC path so the
   * state machine and inventory conversion stay in one place.
   */
  verifyPayment(orderId: string, reference: string): Promise<PaymentVerificationResult>;
}
