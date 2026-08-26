import { Badge } from "@/components/ui/badge";

const timeline = [
  "Requested",
  "Owner Approval",
  "Payment",
  "Confirmed",
  "Packed",
  "Shipped",
  "Delivered",
];

export function ComingSoonPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink">
          {title}
        </h1>
        <Badge variant="gold">Coming soon</Badge>
      </div>
      <div className="border border-ink/10 bg-white/40 p-6 md:p-8">
        <p className="text-sm text-ink-soft leading-relaxed max-w-xl mb-8">
          {description}
        </p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          {timeline.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span className="flex items-center gap-2 text-xs uppercase tracking-widest text-ink-soft/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ink-soft/30" />
                {step}
              </span>
              {i < timeline.length - 1 && (
                <span className="text-ink-soft/20 text-xs" aria-hidden="true">
                  —
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
