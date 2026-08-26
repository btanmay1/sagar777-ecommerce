import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

export function InlineNotice({
  tone,
  children,
}: {
  tone: "success" | "error" | "pending";
  children: React.ReactNode;
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Loader2;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 border px-4 py-3 text-sm",
        tone === "success" && "border-emerald-600/30 bg-emerald-600/5 text-emerald-800",
        tone === "error" && "border-wine-600/30 bg-wine-50 text-wine-800",
        tone === "pending" && "border-ink/15 bg-shell-deep text-ink-soft"
      )}
    >
      <Icon size={ICON_SIZE.sm} className={cn("mt-0.5 shrink-0", tone === "pending" && "animate-spin")} />
      <span>{children}</span>
    </div>
  );
}
