"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

/** Hidden native checkbox driving a styled track+thumb — keeps this a real
 *  form-friendly checkbox (works inside <form> submissions via a shadow
 *  input) while looking like a toggle. */
export function Switch({ checked, onCheckedChange, id, disabled, ...aria }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center border transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-wine-600 border-wine-600" : "bg-transparent border-ink/25"
      )}
      {...aria}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform bg-shell transition-transform duration-200",
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}
