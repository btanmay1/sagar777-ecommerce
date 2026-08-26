import type { LucideIcon } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="sagar-card flex flex-col items-center justify-center gap-3 px-8 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center border border-ink/10 text-ink-soft">
        <Icon size={ICON_SIZE.lg} strokeWidth={1.5} />
      </div>
      <p className="font-[family-name:var(--font-display)] text-lg text-ink">{title}</p>
      <p className="max-w-sm text-sm text-ink-soft leading-relaxed">{description}</p>
    </div>
  );
}
