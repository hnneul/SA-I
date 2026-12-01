"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "./icons";

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  bold?: boolean;
  /** v3 크기: 상자 22·글자 16·줄 높이 44 (마이 하위 화면) */
  lg?: boolean;
  disabled?: boolean;
  className?: string;
};

export default function Checkbox({ checked, onChange, children, bold, lg, disabled, className = "" }: CheckboxProps) {
  return (
    <label className={`flex items-center ${disabled ? "" : "cursor-pointer"} gap-2 ${lg ? "h-11" : ""} ${className}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={`flex shrink-0 items-center justify-center transition-colors ${lg ? "h-[22px] w-[22px] rounded-[6px] border-[1.5px]" : "h-5 w-5 rounded-[5px] border"} peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 ${
          checked ? "border-primary bg-primary text-white" : disabled ? "border-line bg-white" : "border-ink-muted bg-white"
        }`}
      >
        {checked && <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className={`${lg ? `text-base ${disabled ? "text-ink-muted" : "text-ink"}` : bold ? "text-[15px] font-bold text-ink" : "text-[14px] text-ink-sub"}`}>{children}</span>
    </label>
  );
}
