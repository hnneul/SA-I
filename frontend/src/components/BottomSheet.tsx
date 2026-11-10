"use client";

import type { ReactNode } from "react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

// 아래에서 올라오는 시트 (시간 선택, 첫 파편 안내 등)
export default function BottomSheet({ open, onClose, children }: BottomSheetProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-[393px] flex-col justify-end">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative rounded-t-3xl bg-white px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-[sheet-up_.25s_ease-out]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        {children}
      </div>
    </div>
  );
}
