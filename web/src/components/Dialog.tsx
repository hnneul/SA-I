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
  children?: ReactNode;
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
  children,
}: DialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-app items-center justify-center px-10">
      <div className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="relative w-full rounded-2xl bg-white px-5 pt-6 pb-5 text-center animate-[pop-in_.2s_ease-out]"
      >
        <h2 id="dialog-title" className="text-[17px] font-bold">
          {title}
        </h2>
        {message && <p className="mt-2 text-[13px] leading-5 whitespace-pre-line text-ink-sub">{message}</p>}
        {children}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 flex-1 rounded-xl border border-line text-[15px] font-semibold"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-11 flex-1 rounded-xl text-[15px] font-semibold text-white ${{ primary: "bg-primary", dark: "bg-ink", danger: "bg-error" }[confirmTone]}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
