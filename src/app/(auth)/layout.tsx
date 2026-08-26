import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <header className="border-b border-ink/10 py-6">
        <div className="mx-auto max-w-7xl px-6">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-2xl tracking-[0.15em] text-ink"
          >
            SAGAR777
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="border-t border-ink/10 py-6 text-center">
        <p className="text-xs text-ink-soft tracking-wide">
          © {new Date().getFullYear()} SAGAR777 · M/S Sagar Sarees, Meerut
        </p>
      </footer>
    </div>
  );
}
