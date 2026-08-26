import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center text-[11px] tracking-widest uppercase px-2.5 py-1",
  {
    variants: {
      variant: {
        gold: "bg-gold-50 text-gold-ink border border-gold-100",
        wine: "bg-wine-600 text-shell",
        outline: "border border-ink/20 text-ink-soft",
        muted: "bg-shell-deep text-ink-soft",
        ink: "bg-ink text-shell",
        sale: "bg-blue-600 text-shell",
        // Functional "positive/success" state only (in-stock, paid,
        // delivered) — admin/back-office UI, not a brand-identity
        // color. Kept separate from the magenta/gold/blue brand scale
        // used everywhere customer-facing.
        emerald: "bg-emerald-600 text-shell",
      },
    },
    defaultVariants: { variant: "outline" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
