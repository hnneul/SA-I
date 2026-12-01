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
  /** 보기 버튼 모양: 눈 아이콘(로그인) 또는 "보기" 글자(비밀번호 바꾸기) */
  revealStyle?: "icon" | "text";
  /** 안내 문구 대신 칸 아래에 넣을 내용 (비밀번호 조건 목록 등) */
  below?: ReactNode;
  /** 문구 없이 테두리만 빨간색 (조건 목록이 대신 알려 줄 때) */
  invalid?: boolean;
  /** v3 크기: 높이 56·모서리 20·글자 16 (마이 하위 화면) */
  lg?: boolean;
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
  revealStyle = "text",
  below,
  invalid,
  lg,
  type = "text",
  className = "",
  ...rest
}: TextFieldProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // 에러면 빨간 테두리. lg(v3)는 입력 중인 칸만 청록 · 글자만 있으면 진한 회색, 기존 크기는 입력이 있거나 포커스면 민트
  const border =
    error || invalid
      ? "border-error"
      : lg
        ? focused
          ? "border-[1.5px] border-primary"
          : value
            ? "border-ink-muted"
            : "border-line"
        : focused || value
          ? "border-primary"
          : "border-line";

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={lg ? "mb-2 block px-2 text-sm font-medium text-ink-sub" : "mb-1.5 block text-[13px] text-ink-sub"}>
          {label}
        </label>
      )}
      <div className={`flex items-center border bg-white transition-colors ${lg ? "h-14 rounded-[20px] px-3" : "h-[52px] rounded-[10px] px-4"} ${border}`}>
        <input
          id={id}
          value={value}
          type={revealable ? (revealed ? "text" : "password") : type}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={!!error}
          className={`min-w-0 flex-1 bg-transparent text-ink outline-none ${lg ? "text-base placeholder:text-ink-sub" : "text-[15px] placeholder:text-ink-muted"}`}
          {...rest}
        />
        {/* 눈 아이콘: 회색. 미입력·숨김 = 사선 눈(미입력은 누를 수 없음) · 공개 = 열린 눈 */}
        {revealable && (
          <button
            type="button"
            disabled={revealStyle === "icon" && !value}
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? "비밀번호 숨기기" : "비밀번호 보기"}
            className={`ml-2 shrink-0 ${revealStyle === "icon" ? "text-[#999]" : "text-[13px] font-semibold text-ink"}`}
          >
            {revealStyle === "icon" ? <EyeIcon className="h-5 w-5" off={!value || !revealed} /> : "보기"}
          </button>
        )}
        {right}
      </div>
      {error && <p className={lg ? "mt-2 px-2 text-[13px] font-medium text-error" : "mt-1.5 text-xs font-medium text-error"}>{error}</p>}
      {below}
      {!error && !below && hint && (
        <p className={lg ? "mt-2 px-2 text-[13px] leading-[1.4] font-medium text-ink-muted" : "mt-1.5 text-xs text-ink-muted"}>
          {hint}
          {hintOk && " ✓"}
        </p>
      )}
    </div>
  );
}
