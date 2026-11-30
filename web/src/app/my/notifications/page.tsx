"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { ChevronRightIcon, InfoIcon } from "@/components/icons";
import Toggle from "@/components/Toggle";
import { callName, formatAmPm, withSubject } from "@/lib/format";
import { setState, useAppState, type AppState } from "@/lib/store";

type Key = keyof AppState["notifications"];

function Row({
  title,
  desc,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 py-3 ${disabled ? "opacity-40" : ""}`}>
      <div className="flex-1">
        <p className="text-[15px]">{title}</p>
        <p className="mt-0.5 text-xs text-ink-sub">{desc}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} disabled={disabled} />
    </div>
  );
}

// F-18 알림 (15-E)
export default function NotificationsPage() {
  const { notifications: n, character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const [osBlocked, setOsBlocked] = useState(false);

  useEffect(() => {
    // 휴대폰(브라우저) 설정에서 알림이 꺼져 있으면 안내
    if (typeof Notification !== "undefined") setOsBlocked(Notification.permission === "denied");
  }, []);

  const set = (k: Key, v: boolean) => setState((p) => ({ notifications: { ...p.notifications, [k]: v } }));

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="알림" />
      <div className="px-5 pb-8">
        {osBlocked && (
          <div className="mt-2 flex gap-2 rounded-xl border border-primary/30 bg-mint-50 px-4 py-3">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="text-xs leading-5 text-ink-sub">
              휴대폰 설정에서 SA:I 알림이 꺼져 있어요. 설정을 켜야 아래 알림을 받을 수 있어요.
              <p className="mt-1 font-semibold text-ink">휴대폰 설정 열기 ›</p>
            </div>
          </div>
        )}

        <section className="mt-5">
          <h2 className="text-xs text-ink-sub">운세</h2>
          <Row title="오늘의 운세" desc="매일 아침 오늘의 기운을 알려 드려요" checked={n.fortune} onChange={(v) => set("fortune", v)} disabled={osBlocked} />
          <Link
            href="/my/notifications/time"
            aria-disabled={!n.fortune || osBlocked}
            className={`flex h-12 items-center ${!n.fortune || osBlocked ? "pointer-events-none opacity-40" : ""}`}
          >
            <span className="flex-1 text-[15px]">알림 시간</span>
            <span className="text-[13px] text-ink-sub">{formatAmPm(n.fortuneTime)}</span>
            <ChevronRightIcon className="h-5 w-5 text-ink-muted" />
          </Link>
        </section>

        <section className="mt-5">
          <h2 className="text-xs text-ink-sub">대화</h2>
          <Row
            title={`${name}의 한마디`}
            desc={`${withSubject(name)} 가끔 먼저 말을 걸어요`}
            checked={n.characterTalk}
            onChange={(v) => set("characterTalk", v)}
            disabled={osBlocked}
          />
        </section>

        <section className="mt-5">
          <h2 className="text-xs text-ink-sub">방해 금지</h2>
          <Row
            title="밤에는 조용히"
            desc="오후 9시부터 오전 8시까지는 알림을 보내지 않아요"
            checked={n.quietNight}
            onChange={(v) => set("quietNight", v)}
            disabled={osBlocked}
          />
        </section>

        <section className="mt-5">
          <h2 className="text-xs text-ink-sub">혜택 · 소식</h2>
          <Row
            title="이벤트 · 혜택 알림"
            desc="새 기능과 이벤트 소식이에요 (광고성 정보)"
            checked={n.marketing}
            onChange={(v) => set("marketing", v)}
            disabled={osBlocked}
          />
        </section>
      </div>
    </main>
  );
}
