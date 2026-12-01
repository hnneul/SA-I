"use client";

import { useRef, useState, type ReactNode } from "react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

const CLOSE_DISTANCE = 100; // 이만큼 끌어내리면 닫힘

// 아래에서 올라오는 시트 (시간 선택, 첫 파편 안내 등)
// 위쪽 핸들 영역을 끌어내리면 닫힌다. 시트 본문은 휠 스크롤과 겹쳐서 드래그를 받지 않는다.
export default function BottomSheet({ open, onClose, children }: BottomSheetProps) {
  const startY = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  if (!open) return null;

  const end = () => {
    if (startY.current === null) return;
    startY.current = null;
    if (dragY > CLOSE_DISTANCE) onClose();
    setDragY(0);
  };

  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-app flex-col justify-end">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]"
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined }}
        className={`relative rounded-t-3xl bg-white px-6 pb-[max(24px,env(safe-area-inset-bottom))] animate-[sheet-up_.25s_ease-out] ${
          startY.current === null ? "transition-transform duration-200" : ""
        }`}
      >
        <div
          aria-hidden
          className="-mx-6 flex cursor-grab touch-none justify-center pt-3 pb-4"
          onPointerDown={(e) => {
            startY.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (startY.current !== null) setDragY(Math.max(0, e.clientY - startY.current));
          }}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <div className="h-1 w-[38px] rounded-full bg-line" />
        </div>
        {children}
      </div>
    </div>
  );
}
