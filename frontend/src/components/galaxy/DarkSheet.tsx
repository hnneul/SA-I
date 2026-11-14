import type { ReactNode } from "react";

// 은하계 아래쪽 어두운 시트 (겹치는 배경 없이 화면 아래에 붙음)
export default function DarkSheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`absolute inset-x-0 bottom-0 z-10 rounded-t-[22px] bg-[#1e1f1f] px-6 pt-6 pb-[max(28px,env(safe-area-inset-bottom))] text-white animate-[sheet-up_.3s_ease-out] ${className}`}>
      {children}
    </div>
  );
}
