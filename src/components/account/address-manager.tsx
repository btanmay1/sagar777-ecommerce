"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddressCard } from "@/components/account/address-card";
import { AddressForm } from "@/components/account/address-form";
import { JaaliPattern } from "@/components/layout/motif";
import { ICON_SIZE } from "@/lib/design-tokens";
import type { AccountAddress } from "@/lib/account/types";

type Mode = "list" | "add" | { edit: string };

export function AddressManager({ addresses }: { addresses: AccountAddress[] }) {
  const [mode, setMode] = useState<Mode>("list");

  if (mode === "add") {
    return (
      <AddressForm
        key="new"
        onCancel={() => setMode("list")}
        onSaved={() => setMode("list")}
      />
    );
  }

  if (typeof mode === "object") {
    const address = addresses.find((a) => a.id === mode.edit);
    if (address) {
      return (
        <AddressForm
          key={address.id}
          address={address}
          onCancel={() => setMode("list")}
          onSaved={() => setMode("list")}
        />
      );
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-ink-soft">
          {addresses.length} saved {addresses.length === 1 ? "address" : "addresses"}
        </p>
        <Button variant="outline" size="sm" onClick={() => setMode("add")}>
          <Plus size={ICON_SIZE.sm} />
          Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center text-center py-16 px-4 border border-ink/10 bg-white/40">
          <div className="relative mb-6 h-14 w-14 overflow-hidden">
            <JaaliPattern className="text-wine-600" opacity={0.4} />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-xl text-ink mb-2">
            No saved addresses yet
          </h2>
          <p className="text-sm text-ink-soft leading-relaxed max-w-sm mb-7">
            Add a delivery address so checkout is one step faster next time.
          </p>
          <Button variant="primary" onClick={() => setMode("add")}>
            Add Your First Address
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => setMode({ edit: address.id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
