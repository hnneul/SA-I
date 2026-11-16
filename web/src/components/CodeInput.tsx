"use client";

import { useRef } from "react";

type CodeInputProps = {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  error?: boolean;
};

// 6자리 인증번호 칸 - 실제로는 숨은 입력칸 하나로 받고 칸 6개로 보여줌
export default function CodeInput({ value, onChange, length = 6, error }: CodeInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const active = Math.min(value.length, length - 1);

  return (
    <div className="relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="인증번호 6자리"
        className="absolute inset-0 h-full w-full opacity-0"
        autoFocus
      />
      <div className="flex justify-between gap-2" aria-hidden>
        {Array.from({ length }).map((_, i) => (
          <div
            key={i}
            className={`flex h-[52px] flex-1 items-center justify-center rounded-[10px] border bg-white text-lg font-semibold ${
              error ? "border-error" : i === active && value.length < length ? "border-[1.5px] border-primary" : "border-line"
            }`}
          >
            {value[i] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
