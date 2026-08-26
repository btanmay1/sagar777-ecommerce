import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="text-center mb-10">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-ink">
          Reset Password
        </h1>
        <p className="text-sm text-ink-soft mt-2">
          Enter your email and we&apos;ll send you a link to reset it.
        </p>
      </div>

      <ForgotPasswordForm />

      <p className="text-sm text-center mt-6">
        <Link href="/login" className="text-wine-600 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
