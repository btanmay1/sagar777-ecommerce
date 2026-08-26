import type {
  PaymentInstructions,
  PaymentService,
  PaymentVerificationResult,
} from "./types";

/**
 * Manual UPI verification (spec section 11). This is the only
 * PaymentService implementation until a real gateway is added.
 *
 * IMPORTANT: verifyPayment() here can NEVER return { verified: true } on
 * its own. A UTR is evidence a customer submitted, not proof a payment
 * happened — CLAUDE.md rule 5. The actual transition to ORDER_CONFIRMED
 * only happens when an owner reviews the submission in the admin
 * dashboard and calls the `verify_payment` database function directly
 * (see supabase/migrations/0009_order_workflow_functions.sql). This
 * class exists for interface symmetry with a future gateway, not to gate
 * anything — do not add auto-verification logic here.
 */
export class ManualUpiPayment implements PaymentService {
  constructor(private readonly upiId: string) {}

  async createPaymentInstructions(
    orderId: string,
    amount: number
  ): Promise<PaymentInstructions> {
    return {
      method: "MANUAL_UPI",
      orderId,
      amount,
      upiId: this.upiId,
    };
  }

  async verifyPayment(): Promise<PaymentVerificationResult> {
    return {
      verified: false,
      reason:
        "Manual UPI payments are never auto-verified. An owner must review the UTR and call verify_payment() in the admin dashboard.",
    };
  }
}
