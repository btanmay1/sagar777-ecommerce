import { cn } from "@/lib/utils";

/**
 * Base shimmer block for skeleton loading states. Uses a soft
 * champagne-tinted pulse rather than a generic grey block, so loading
 * states still read as "SAGAR777" rather than a stock template.
 * `prefers-reduced-motion` is already handled globally in globals.css
 * (collapses all animation durations to ~0), so no extra guard needed.
 */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse bg-shell-deep", className)}
      {...props}
    />
  );
}
