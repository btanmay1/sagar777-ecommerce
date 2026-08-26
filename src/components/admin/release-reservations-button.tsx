"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { releaseExpiredReservationsAction } from "@/app/admin/actions";

export function ReleaseReservationsButton() {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setMessage(null);
    const result = await releaseExpiredReservationsAction();
    setPending(false);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setMessage(
      result.released && result.released > 0
        ? `Released ${result.released} expired reservation${result.released === 1 ? "" : "s"}.`
        : "No expired reservations to release."
    );
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="sm" disabled={pending} onClick={handleClick}>
        {pending ? "Checking…" : "Release expired reservations"}
      </Button>
      {message && <span className="text-xs text-ink-soft">{message}</span>}
    </div>
  );
}
