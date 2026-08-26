import * as React from "react";
import { ChevronDown } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

/**
 * A plain <select>, styled to match Input/Textarea, rather than the Radix
 * Select primitive — a native element gives free keyboard/mobile/a11y
 * behavior and is all the admin filter bar and form dropdowns need here.
 */
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, invalid, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "w-full appearance-none border bg-transparent px-4 py-3 pr-10 text-sm text-ink",
            "border-ink/20 focus:border-wine-600 focus:outline-none focus:ring-1 focus:ring-wine-600/30",
            "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50",
            invalid && "border-wine-600 focus:ring-wine-600/40",
            className
          )}
          aria-invalid={invalid || undefined}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={ICON_SIZE.sm}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
        />
      </div>
    );
  }
);
Select.displayName = "Select";

export { Select };
