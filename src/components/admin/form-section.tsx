import { Label } from "@/components/ui/label";

export function FormField({
  htmlFor,
  label,
  error,
  hint,
  children,
}: {
  htmlFor: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-wine-800">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-soft/70">{hint}</p>
      ) : null}
    </div>
  );
}

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-ink/10 bg-white/40 p-6">
      <h2 className="font-[family-name:var(--font-display)] text-lg text-ink mb-1">{title}</h2>
      {description && <p className="text-sm text-ink-soft mb-5">{description}</p>}
      {!description && <div className="mb-5" />}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
    </section>
  );
}
