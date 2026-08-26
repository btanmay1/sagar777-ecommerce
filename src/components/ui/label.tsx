import * as React from "react";
import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "block text-xs uppercase tracking-widest text-ink-soft mb-2",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
