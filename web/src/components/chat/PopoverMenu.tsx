"use client";

import type { ReactNode } from "react";

export type PopoverItem = { label: string; icon: ReactNode; danger?: boolean; onClick: () => void };

// 누른 버튼 아래에 뜨는 작은 메뉴 (피그마 07-B 02 대화 관리 · 11-B 폴더 관리). 아래 자리가 모자라면 위로
export default function PopoverMenu({ anchor, items, onClose }: { anchor: DOMRect | null; items: PopoverItem[]; onClose: () => void }) {
  if (!anchor) return null;
  const h = items.length * 48 + 8;
  const below = anchor.bottom + 4 + h < window.innerHeight - 16;
  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      <ul
        role="menu"
        className="fixed w-[208px] rounded-[14px] border border-[#d1dada] bg-white py-1 shadow-[0_4px_16px_rgba(13,33,33,0.16)] animate-[fade-in_.15s_ease-out]"
        style={{ right: window.innerWidth - anchor.right, ...(below ? { top: anchor.bottom + 4 } : { top: anchor.top - 4 - h }) }}
      >
        {items.map((it) => (
          <li key={it.label}>
            <button
              type="button"
              role="menuitem"
              onClick={() => (onClose(), it.onClick())}
              className={`flex h-12 w-full items-center gap-3 px-4 text-[15px] active:bg-black/[0.04] ${it.danger ? "text-[#dc2f3a]" : ""}`}
            >
              {it.icon}
              {it.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
