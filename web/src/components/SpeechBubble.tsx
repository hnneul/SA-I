import type { ReactNode } from "react";

// 캐릭터 말풍선 (아래 꼬리)
export default function SpeechBubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-xl border border-black/5 bg-white px-4 py-3 text-[13px] leading-[1.55] text-ink shadow-[0_4px_16px_rgba(0,0,0,0.10)] ${className}`}
    >
      {children}
      <span className="absolute -bottom-1.5 left-8 h-3 w-3 rotate-45 bg-white" aria-hidden />
    </div>
  );
}
