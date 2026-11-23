"use client";

import type React from "react";

type DialogProps = {
  open: boolean;
  title: string;
  message?: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  /** 확인 버튼 색 (기본 민트) */
  confirmTone?: "primary" | "dark" | "danger";
  /** 확인 버튼 막기 (입력이 비었을 때) */
  confirmDisabled?: boolean;
  /** 제목 아래 입력칸 등 */
  children?: React.ReactNode;
  /** Figma v4 대화 기록 대화상자: 제목 왼쪽, 둥근 알약 버튼 */
  pill?: boolean;
};

// 가운데 확인 대화상자 (로그아웃, 사주 정보 바꾸기, 저장할까요 등)
export default function Dialog({
  open,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmTone = "primary",
  confirmDisabled = false,
  children,
  pill = false,
}: DialogProps) {
  if (!open) return null;
  return (
    <div className={`fixed inset-0 z-50 mx-auto flex max-w-[393px] items-center justify-center ${pill ? "px-4" : "px-10"}`}>
      <div className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="relative w-full rounded-2xl bg-white px-5 pt-6 pb-5 text-center animate-[pop-in_.2s_ease-out]"
      >
        <h2 id="dialog-title" className={`text-[17px] font-bold ${pill ? "text-left" : ""}`}>
          {title}
        </h2>
        {message && <p className="mt-2 text-[13px] leading-5 whitespace-pre-line text-ink-sub">{message}</p>}
        {children}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={`h-11 flex-1 border border-line text-[15px] font-semibold ${pill ? "rounded-full" : "rounded-xl"}`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`h-11 flex-1 text-[15px] font-semibold text-white disabled:bg-disabled ${pill ? "rounded-full" : "rounded-xl"} ${confirmTone === "dark" ? "bg-ink" : confirmTone === "danger" ? "bg-[#f0626a]" : "bg-primary"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
