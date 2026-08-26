"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { deleteAddressAction, setDefaultAddressAction } from "@/app/actions/addresses";
import type { AccountAddress } from "@/lib/account/types";

export function AddressCard({
  address,
  onEdit,
}: {
  address: AccountAddress;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const remove = () => {
    if (!window.confirm("Remove this address?")) return;
    startTransition(async () => {
      await deleteAddressAction(address.id);
      router.refresh();
    });
  };

  const setDefault = () => {
    startTransition(async () => {
      await setDefaultAddressAction(address.id);
      router.refresh();
    });
  };

  return (
    <div className="border border-ink/10 bg-white/40 p-6">
      <div className="flex items-center gap-2 mb-3">
        <p className="text-sm text-ink">{address.fullName}</p>
        {address.isDefault && <Badge variant="gold">Default</Badge>}
      </div>

      <p className="text-sm text-ink-soft leading-relaxed">
        {address.line1}
        {address.line2 ? `, ${address.line2}` : ""}
        <br />
        {address.city}, {address.state} — {address.pincode}
        <br />
        {address.phone}
      </p>

      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-xs">
        <button
          type="button"
          onClick={onEdit}
          className="text-wine-600 hover:underline underline-offset-4"
        >
          Edit
        </button>
        {!address.isDefault && (
          <button
            type="button"
            onClick={setDefault}
            disabled={isPending}
            className="text-ink-soft hover:text-wine-600 underline underline-offset-4 disabled:opacity-50"
          >
            Set as Default
          </button>
        )}
        <button
          type="button"
          onClick={remove}
          disabled={isPending}
          className="text-ink-soft hover:text-wine-600 underline underline-offset-4 disabled:opacity-50"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
