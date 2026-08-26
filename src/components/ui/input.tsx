import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full border bg-transparent px-4 py-3 text-sm text-ink placeholder:text-ink-soft/50",
          "border-ink/20 focus:border-wine-600 focus:outline-none focus:ring-1 focus:ring-wine-600/30",
          "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          invalid && "border-wine-600 focus:ring-wine-600/40",
          className
        )}
        aria-invalid={invalid || undefined}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
