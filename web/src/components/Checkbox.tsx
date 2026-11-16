"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "./icons";

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  bold?: boolean;
  className?: string;
};

export default function Checkbox({ checked, onChange, children, bold, className = "" }: CheckboxProps) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 ${
          checked ? "border-primary bg-primary text-white" : "border-ink-muted bg-white"
        }`}
      >
        {checked && <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className={`${bold ? "text-[15px] font-bold text-ink" : "text-[14px] text-ink-sub"}`}>{children}</span>
    </label>
  );
}
