"use client";

import Link from "next/link";
import { ChatIcon, HomeIcon, UserIcon } from "./icons";

type Tab = "home" | "chat" | "my";

const tabs = [
  { key: "home", label: "홈", href: "/home", Icon: HomeIcon },
  { key: "chat", label: "대화", href: "/chat", Icon: ChatIcon },
  { key: "my", label: "마이", href: "/my", Icon: UserIcon },
] as const;

// 하단 탭 (홈 · 대화 · 마이)
export default function TabBar({ active }: { active: Tab }) {
  return (
    <nav className="sticky bottom-0 z-20 mt-auto flex h-[72px] shrink-0 items-start border-t border-black/5 bg-white pt-2 pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ key, label, href, Icon }) => {
        const on = key === active;
        return (
          <Link
            key={key}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 text-[11px] ${on ? "font-semibold text-ink" : "text-ink-muted"}`}
          >
            <Icon className="h-6 w-6" filled={on} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
