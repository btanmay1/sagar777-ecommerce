import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "@/app/(auth)/reset-password/reset-password-form";

export const metadata: Metadata = { title: "Account Security" };

export default async function SecurityPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink mb-6">
        Account Security
      </h1>

      <div className="border border-ink/10 bg-white/40 p-6 md:p-8 mb-8 space-y-1">
        <p className="text-xs uppercase tracking-widest text-ink-soft">
          Signed in as
        </p>
        <p className="text-sm text-ink">{user?.email}</p>
      </div>

      <div className="border border-ink/10 bg-white/40 p-6 md:p-8 max-w-md">
        <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-1">
          Change Password
        </h2>
        <p className="text-sm text-ink-soft mb-6">
          Choose a new password. You&apos;ll stay signed in on this device.
        </p>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
