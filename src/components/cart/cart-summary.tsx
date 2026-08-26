import { formatINR } from "@/lib/utils";
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "@/lib/account/types";
import { Button } from "@/components/ui/button";

export function CartSummary({
  subtotal,
  hasUnavailableItems,
}: {
  subtotal: number;
  hasUnavailableItems: boolean;
}) {
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="border border-ink/10 bg-white/40 p-6 md:p-8 md:sticky md:top-28">
      <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-6">
        Order Summary
      </h2>

      <dl className="space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd className="text-ink">{formatINR(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Shipping</dt>
          <dd className="text-ink">{shipping === 0 ? "Free" : formatINR(shipping)}</dd>
        </div>
      </dl>

      {shipping > 0 && remainingForFreeShipping > 0 && (
        <p className="text-xs text-gold-ink mt-3">
          Add {formatINR(remainingForFreeShipping)} more for free shipping
        </p>
      )}

      <div className="flex justify-between items-baseline mt-5 pt-5 border-t border-ink/10">
        <span className="text-sm text-ink">Total</span>
        <span className="text-xl text-ink">{formatINR(total)}</span>
      </div>
      <p className="text-xs text-ink-soft mt-1">Inclusive of all taxes</p>

      <Button
        variant="primary"
        size="lg"
        className="w-full font-medium mt-6"
        disabled={hasUnavailableItems}
      >
        Proceed to Checkout
      </Button>
      {hasUnavailableItems && (
        <p className="text-xs text-wine-800 mt-3 text-center">
          Remove unavailable items to continue
        </p>
      )}
    </div>
  );
}
