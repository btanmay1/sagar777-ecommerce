"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  addAddressAction,
  updateAddressAction,
  type AddressActionState,
} from "@/app/actions/addresses";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { AccountAddress } from "@/lib/account/types";

const initialState: AddressActionState = {};

export function AddressForm({
  address,
  onCancel,
  onSaved,
}: {
  address?: AccountAddress;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const action = address ? updateAddressAction.bind(null, address.id) : addAddressAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onSaved();
    }
    // Only fire when a fresh success message arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="space-y-5 border border-ink/10 bg-white/40 p-6 md:p-8">
      <h2 className="font-[family-name:var(--font-display)] text-lg text-ink">
        {address ? "Edit Address" : "Add a New Address"}
      </h2>

      {state.error && (
        <p className="border border-wine-600/30 bg-wine-50 text-wine-800 text-sm px-4 py-3">
          {state.error}
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={address?.fullName}
            required
            invalid={!!state.fieldErrors?.fullName}
          />
          {state.fieldErrors?.fullName && (
            <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.fullName}</p>
          )}
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            defaultValue={address?.phone}
            required
            invalid={!!state.fieldErrors?.phone}
          />
          {state.fieldErrors?.phone && (
            <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="line1">Address Line 1</Label>
        <Input
          id="line1"
          name="line1"
          defaultValue={address?.line1}
          required
          invalid={!!state.fieldErrors?.line1}
        />
        {state.fieldErrors?.line1 && (
          <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.line1}</p>
        )}
      </div>

      <div>
        <Label htmlFor="line2">Address Line 2 (optional)</Label>
        <Input id="line2" name="line2" defaultValue={address?.line2 ?? ""} />
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        <div>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            defaultValue={address?.city}
            required
            invalid={!!state.fieldErrors?.city}
          />
          {state.fieldErrors?.city && (
            <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.city}</p>
          )}
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            name="state"
            defaultValue={address?.state}
            required
            invalid={!!state.fieldErrors?.state}
          />
          {state.fieldErrors?.state && (
            <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.state}</p>
          )}
        </div>
        <div>
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            id="pincode"
            name="pincode"
            inputMode="numeric"
            defaultValue={address?.pincode}
            required
            invalid={!!state.fieldErrors?.pincode}
          />
          {state.fieldErrors?.pincode && (
            <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.pincode}</p>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-ink-soft cursor-pointer">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={address?.isDefault}
          className="h-4 w-4 accent-wine-600"
        />
        Set as default address
      </label>

      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : address ? "Save Changes" : "Add Address"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
