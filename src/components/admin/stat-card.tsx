import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warning";
}) {
  return (
    <div className="sagar-card p-5">
      <p className="sagar-eyebrow">{label}</p>
      <p
        className={cn(
          "mt-3 font-[family-name:var(--font-display)] font-display-nums text-3xl text-ink",
          tone === "warning" && "text-wine-600"
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1.5 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}
