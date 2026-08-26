import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div>
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-ink mb-3">
          Welcome back
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-ink">
          Sign In
        </h1>
        <p className="text-sm text-ink-soft mt-2">
          New to SAGAR777?{" "}
          <Link href="/signup" className="text-wine-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <LoginForm next={next ?? "/account"} />
    </div>
  );
}
