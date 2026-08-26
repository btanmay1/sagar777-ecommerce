"use client";

import { useActionState } from "react";
import { forgotPasswordAction, type AuthActionState } from "../actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    initialState
  );

  if (state.success) {
    return (
      <div className="border border-emerald-600/30 bg-emerald-600/5 text-emerald-800 text-sm px-5 py-4 text-center">
        {state.success}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <p className="border border-wine-600/30 bg-wine-50 text-wine-800 text-sm px-4 py-3">
          {state.error}
        </p>
      )}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Sending…" : "Send Reset Link"}
      </Button>
    </form>
  );
}
