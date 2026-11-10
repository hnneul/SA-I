"use client";

import type { ReactNode } from "react";

type ToastProps = {
  show: boolean;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
  icon?: ReactNode;
  /** 입력창 위에 띄울 때 아래 여백 */
  bottom?: number;
};

// 아래에서 올라오는 알림 (16px 아래에서 올라오며 나타남)
export default function Toast({ show, children, action, icon, bottom = 96 }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ bottom }}
      className={`pointer-events-none fixed inset-x-0 z-30 mx-auto max-w-[393px] px-4 transition-all duration-300 ${
        show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-xl bg-ink/90 px-4 py-3 text-[13px] text-white">
        {icon}
        <span className="flex-1">{children}</span>
        {action && (
          <button type="button" onClick={action.onClick} className="shrink-0 font-semibold">
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}
