"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Header from "@/components/Header";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import Toast from "@/components/Toast";
import { dayRecord, longDate, saveFeedback, shortDate, timeLabel } from "@/lib/records";
import { todayKey, useAppState, type Feedback } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

const FEEDBACK: Feedback[] = ["잘 맞았어요", "조금 달랐어요", "전혀 달랐어요"];

// 그날의 기록: 부적·운세 요약 + 운세가 맞았는지 + 그날의 메모
// ?edited=1 이면 메모를 고치고 돌아온 것 (알림 띄움)
function DayRecordView() {
  const params = useSearchParams();
  const date = params.get("date") ?? todayKey();
  const s = useAppState();
  const r = dayRecord(date, s);
  const [toast, setToast] = useState(params.get("edited") === "1");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!r) {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title={`${shortDate(date)}의 기록`} />
        <p className="mt-20 text-center text-[14px] text-ink-sub">이 날은 부적을 뽑지 않았어요.</p>
      </main>
    );
  }
  const t = TALISMANS[r.talisman];

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={`${shortDate(date)}의 기록`} />
      <div className="px-5 pb-10">
        <section className="mt-3 rounded-[14px] border border-line px-4 py-4">
          <div className="flex gap-3">
            {/* 부적을 누르면 지난 부적 크게 보기 */}
            <Link href={`/talisman/past?date=${date}`} aria-label={`${t.name} 부적 크게 보기`}>
              <TalismanCardImage id={t.id} width={34} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-ink-sub">
                {longDate(date)} · {t.name} 부적
              </p>
              <p className="mt-0.5 text-[16px] font-bold">{t.headline}</p>
            </div>
          </div>
          <p className="mt-2 text-[13px] text-ink-sub">{t.tip}</p>
          <Link href={`/talisman/past?date=${date}`} className="mt-3 flex items-center gap-0.5 text-[13px] font-semibold">
            오늘의 부적 보기 <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </section>

        <h2 className="mt-8 text-[17px] font-bold">오늘 운세, 맞았나요?</h2>
        <div className="mt-3 flex gap-2">
          {FEEDBACK.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={r.feedback === f}
              onClick={() => saveFeedback(date, f)}
              className={`h-9 flex-1 rounded-full text-[12px] ${r.feedback === f ? "bg-ink font-bold text-white" : "border border-line text-ink-sub"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-8 flex items-center">
          <h2 className="flex-1 text-[17px] font-bold">오늘의 메모</h2>
          {r.memo && (
            <Link href={`/galaxy/memo?date=${date}`} className="text-[13px] text-ink-sub">
              수정
            </Link>
          )}
        </div>
        <Link href={`/galaxy/memo?date=${date}`} className="mt-3 block rounded-[12px] border border-line px-4 py-4">
          {r.memo ? (
            <>
              <p className="text-[14px] leading-[1.6]">{r.memo.text}</p>
              <p className="mt-2 text-[11px] text-ink-muted">{timeLabel(r.memo.at)}에 남김</p>
            </>
          ) : (
            <p className="text-[13px] leading-[1.6] text-ink-muted">
              이날은 어땠나요?
              <br />
              생각나는 대로 적어 보세요.
            </p>
          )}
        </Link>
      </div>
      <Toast show={toast} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
        메모를 수정했어요
      </Toast>
    </main>
  );
}

export default function DayRecordPage() {
  return (
    <Suspense>
      <DayRecordView />
    </Suspense>
  );
}
