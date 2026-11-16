"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { EyeIcon } from "./icons";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  /** 빨간 에러 문구 (있으면 테두리도 빨간색) */
  error?: string;
  /** 아래 회색 안내 문구 */
  hint?: string;
  /** 안내 조건을 만족했을 때 ✓ 표시 */
  hintOk?: boolean;
  /** 입력칸 오른쪽 요소 (버튼 등) */
  right?: ReactNode;
  /** 비밀번호 보기/접기 버튼 */
  revealable?: boolean;
  /** 안내 문구 대신 칸 아래에 넣을 내용 (비밀번호 조건 목록 등) */
  below?: ReactNode;
};

export default function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  hintOk,
  right,
  revealable,
  below,
  type = "text",
  className = "",
  ...rest
}: TextFieldProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // 입력이 있거나 포커스면 민트 테두리, 에러면 빨간 테두리
  const border = error
    ? "border-error"
    : focused || value
      ? "border-primary"
      : "border-line";

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] text-ink-sub">
          {label}
        </label>
      )}
      <div
        className={`flex h-[52px] items-center rounded-[10px] border bg-white px-4 transition-colors ${border}`}
      >
        <input
          id={id}
          value={value}
          type={revealable ? (revealed ? "text" : "password") : type}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={!!error}
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-muted"
          {...rest}
        />
        {/* 비밀번호 표시 규칙: 미입력 회색 사선 눈(누를 수 없음) · 숨김 청록 사선 눈 · 공개 청록 열린 눈 */}
        {revealable && (
          <button
            type="button"
            disabled={!value}
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? "비밀번호 숨기기" : "비밀번호 보기"}
            className="-mr-3 ml-1 flex h-11 w-11 shrink-0 items-center justify-center text-primary disabled:text-ink-muted"
          >
            <EyeIcon className="h-5 w-5" off={!value || !revealed} />
          </button>
        )}
        {right}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-error">{error}</p>}
      {below}
      {!error && !below && (
        hint && (
          <p className="mt-1.5 text-xs text-ink-muted">
            {hint}
            {hintOk && " ✓"}
          </p>
        )
      )}
    </div>
  );
}
