"use client";

import * as React from "react";
import { getPaymentProofUrlAction } from "@/app/admin/actions";

export function PaymentProofButton({ screenshotPath }: { screenshotPath: string | null }) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (!screenshotPath) {
    return <span className="text-xs text-ink-soft">No proof uploaded</span>;
  }

  async function handleClick() {
    setLoading(true);
    setError(null);
    const result = await getPaymentProofUrlAction(screenshotPath as string);
    setLoading(false);
    if (result.error || !result.url) {
      setError(result.error ?? "Could not load proof.");
      return;
    }
    window.open(result.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="text-xs text-wine-600 underline underline-offset-4 hover:text-wine-800 disabled:opacity-50"
      >
        {loading ? "Loading…" : "View proof"}
      </button>
      {error && <p className="mt-1 text-[11px] text-wine-800">{error}</p>}
    </div>
  );
}
