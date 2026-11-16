"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Logo from "./Logo";
import { ChevronLeftIcon } from "./icons";

type HeaderProps = {
  /** 뒤로가기 버튼 표시 */
  back?: boolean;
  /** 뒤로가기를 눌렀을 때 직접 처리하고 싶을 때 (없으면 이전 화면) */
  onBack?: () => void;
  /** 가운데 제목 (없으면 왼쪽에 SA:I 로고) */
  title?: string;
  /** 로고 숨기기 */
  hideLogo?: boolean;
  right?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
};

export default function Header({
  back = false,
  onBack,
  title,
  hideLogo = false,
  right,
  tone = "light",
  className = "",
}: HeaderProps) {
  const router = useRouter();
  const color = tone === "dark" ? "text-white" : "text-ink";

  return (
    <header className={`relative flex h-14 shrink-0 items-center gap-2 px-4 ${color} ${className}`}>
      {back && (
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={onBack ?? (() => router.back())}
          className="-ml-1 flex h-9 w-9 items-center justify-center"
        >
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
      )}
      {title ? (
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold">{title}</h1>
      ) : (
        !hideLogo && <Logo className={`text-lg ${back ? "" : "ml-1"}`} />
      )}
      {right && <div className="ml-auto flex items-center">{right}</div>}
    </header>
  );
}
