"use client";

import type { ReactNode } from "react";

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
  children?: ReactNode;
  /** 제목 왼쪽 정렬 (이름 바꾸기·폴더 만들기처럼 입력칸이 있는 대화상자) */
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
    <div className={`fixed inset-0 z-50 mx-auto flex max-w-app items-center justify-center ${pill ? "px-4" : "px-9"}`}>
      <div className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="relative w-full rounded-[24px] bg-white px-5 pt-7 pb-5 text-center animate-[pop-in_.2s_ease-out]"
      >
        <h2 id="dialog-title" className={`text-lg font-bold ${pill ? "text-left" : ""}`}>
          {title}
        </h2>
        {message && <p className="mt-2 text-sm leading-[1.5] whitespace-pre-line text-ink-sub">{message}</p>}
        {children}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onCancel} className={`h-11 flex-1 rounded-[20px] border border-line text-[19px] font-bold`}>
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`h-11 flex-1 rounded-[20px] text-[19px] font-bold text-white disabled:bg-disabled ${confirmTone === "dark" ? "bg-ink" : confirmTone === "danger" ? "bg-[#f0626a]" : "bg-primary"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
