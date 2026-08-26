import { Check } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

export type WizardStepStatus = "complete" | "current" | "upcoming";

export interface WizardStep {
  label: string;
  status: WizardStepStatus;
}

/**
 * Makes the product create/edit flow's three real stages explicit —
 * Details, Variants, Photos — since creating a product always has to
 * save the base row first (variants/images are FK'd to a product id).
 * Square indicators, not circles, to match the system's "sharp-edged,
 * not rounded" rule (docs/DESIGN_SYSTEM.md) rather than defaulting to
 * a generic rounded stepper.
 */
export function ProductWizardSteps({ steps }: { steps: WizardStep[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-6">
      {steps.map((step, i) => (
        <li key={step.label} className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center border text-[11px] font-medium",
                step.status === "complete" && "bg-wine-600 border-wine-600 text-shell",
                step.status === "current" && "border-wine-600 text-wine-600",
                step.status === "upcoming" && "border-ink/20 text-ink-soft/50"
              )}
              aria-hidden="true"
            >
              {step.status === "complete" ? <Check size={ICON_SIZE.xs} /> : i + 1}
            </span>
            <span
              className={cn(
                "text-xs uppercase tracking-widest",
                step.status === "upcoming" ? "text-ink-soft/50" : "text-ink"
              )}
            >
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <span className="h-px w-8 bg-ink/15" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}
