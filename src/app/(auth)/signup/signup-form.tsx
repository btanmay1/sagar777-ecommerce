"use client";

import { useActionState } from "react";
import { signUpAction, type AuthActionState } from "../actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(
    signUpAction,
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
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          invalid={!!state.fieldErrors?.fullName}
        />
        {state.fieldErrors?.fullName && (
          <p className="mt-1 text-xs text-wine-800">
            {state.fieldErrors.fullName}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          invalid={!!state.fieldErrors?.email}
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.email}</p>
        )}
      </div>

      <div>
        <Label htmlFor="phone">Mobile Number (optional)</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          invalid={!!state.fieldErrors?.phone}
        />
        {state.fieldErrors?.phone && (
          <p className="mt-1 text-xs text-wine-800">{state.fieldErrors.phone}</p>
        )}
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          invalid={!!state.fieldErrors?.password}
        />
        {state.fieldErrors?.password ? (
          <p className="mt-1 text-xs text-wine-800">
            {state.fieldErrors.password}
          </p>
        ) : (
          <p className="mt-1 text-xs text-ink-soft/70">
            8+ characters, with upper, lower and a number.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          invalid={!!state.fieldErrors?.confirmPassword}
        />
        {state.fieldErrors?.confirmPassword && (
          <p className="mt-1 text-xs text-wine-800">
            {state.fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create Account"}
      </Button>

      <p className="text-[11px] text-ink-soft/70 text-center leading-relaxed">
        By creating an account you agree to SAGAR777&apos;s{" "}
        <a href="/terms" className="underline hover:text-wine-600">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-wine-600">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
