"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Header from "@/components/Header";
import { dayRecord, saveMemo, shortDate } from "@/lib/records";
import { todayKey } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

// 그날의 메모 쓰기·고치기 (그날의 기록에서 들어옴)
function MemoEdit() {
  const router = useRouter();
  const date = useSearchParams().get("date") ?? todayKey();
  const r = dayRecord(date);
  const [text, setText] = useState(r?.memo?.text ?? "");

  const save = () => {
    if (!text.trim()) return;
    saveMemo(date, text.trim(), r?.memo?.mood);
    router.replace(`/galaxy/day?date=${date}&edited=1`);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header
        back
        title={`${shortDate(date)} 메모`}
        right={
          <button type="button" onClick={save} disabled={!text.trim()} className="text-[15px] font-semibold disabled:text-ink-muted">
            저장
          </button>
        }
      />
      <div className="flex flex-1 flex-col px-5 pt-2 pb-6">
        {r && (
          <p className="text-[12px] text-ink-sub">
            {TALISMANS[r.talisman].name} 부적 · {TALISMANS[r.talisman].headline}
          </p>
        )}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 100))}
          autoFocus
          placeholder="이날은 어땠나요? 생각나는 대로 적어 보세요."
          aria-label={`${shortDate(date)} 메모`}
          className="mt-4 min-h-[200px] flex-1 resize-none text-[15px] leading-[1.6] outline-none placeholder:text-ink-muted"
        />
        <p className="text-right text-[12px] text-ink-muted tabular-nums">{text.length}/100</p>
      </div>
    </main>
  );
}

export default function MemoEditPage() {
  return (
    <Suspense>
      <MemoEdit />
    </Suspense>
  );
}
