import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function SignUpPage() {
  return (
    <div>
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-ink mb-3">
          Join SAGAR777
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-ink">
          Create Account
        </h1>
        <p className="text-sm text-ink-soft mt-2">
          Already have an account?{" "}
          <Link href="/login" className="text-wine-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <SignUpForm />
    </div>
  );
}
