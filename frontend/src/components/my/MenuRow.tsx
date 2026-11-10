import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/icons";

type MenuRowProps = {
  label: string;
  value?: ReactNode;
  href?: string;
  onClick?: () => void;
  muted?: boolean;
};

// 마이 화면 목록 한 줄
export default function MenuRow({ label, value, href, onClick, muted }: MenuRowProps) {
  const inner = (
    <>
      <span className={`flex-1 text-[15px] ${muted ? "text-ink-sub" : "text-ink"}`}>{label}</span>
      {value && <span className="text-[13px] text-ink-sub">{value}</span>}
      {(href || onClick) && <ChevronRightIcon className="h-5 w-5 text-ink-muted" />}
    </>
  );
  const cls = "flex min-h-[52px] w-full items-center gap-2 text-left";
  if (href)
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  return <div className={cls}>{inner}</div>;
}

export function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-1 text-xs text-ink-sub">{title}</h2>
      {children}
    </section>
  );
}
