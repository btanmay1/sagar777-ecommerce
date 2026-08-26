import type { Metadata } from "next";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Set New Password",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <div className="text-center mb-10">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-ink">
          Set New Password
        </h1>
        <p className="text-sm text-ink-soft mt-2">
          Choose a new password for your account.
        </p>
      </div>

      <ResetPasswordForm />
    </div>
  );
}
