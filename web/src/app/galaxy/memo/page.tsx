"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { ConstellationRequired, dayRecord, saveDay, shortDate } from "@/lib/records";
import { MOODS, todayKey, type Mood } from "@/lib/store";
import { TALISMANS, talismanSquare } from "@/mocks/talisman";

export default function PiecePage() {
  return (
    <Suspense>
      <Piece />
    </Suspense>
  );
}

// 06-C 오늘의 조각 (Figma v4): 기분(2개까지) + 오늘 기록 → "은하계에 저장했어요"
// ?date= 로 열면 09-B 그날 조각 불러오기·수정 → 저장하면 은하계로 돌아감
function Piece() {
  const router = useRouter();
  const today = todayKey();
  const date = useSearchParams().get("date") ?? today;
  const isToday = date === today;
  const day = isToday ? "오늘" : "그날";
  const r = dayRecord(date);
  const [moods, setMoods] = useState<Mood[]>(r?.memo?.moods ?? []);
  const [text, setText] = useState(r?.memo?.text ?? "");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  // 오늘 부적을 아직 안 뽑았으면 먼저 뽑기로, 저장 안 한 지난 날이면 은하계로
  useEffect(() => {
    if (isToday ? !r : !r?.saved) router.replace(isToday ? "/talisman" : "/galaxy");
  }, [r, isToday, router]);

  const save = async () => {
    if (!text.trim() || saving) return;
    setSaving(true);
    setError(false);
    try {
      await saveDay({ ...(isToday ? {} : { date }), moods, memo: text.trim() });
      if (isToday) setDone(true);
      else router.push("/galaxy");
    } catch (e) {
      // 이번 달 별자리부터 고르고 다시 쓰러 돌아옴
      if (e instanceof ConstellationRequired) return router.push(`/galaxy?pick=1&next=${encodeURIComponent("/galaxy/memo")}`);
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back onBack={() => router.push("/home")} title="오늘의 조각" />
        <div className="flex justify-center gap-1.5 pt-3" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        </div>
        <div className="flex flex-1 flex-col items-center px-5 pb-[43px]">
          <div className="relative mt-[20dvh] flex items-center justify-center">
            <span
              className="absolute h-[200px] w-[200px] rounded-full"
              style={{ background: "radial-gradient(circle, rgba(170,240,225,0.55) 0%, rgba(170,240,225,0) 70%)" }}
            />
            <Image src="/images/mascot/ring.webp" alt="" width={493} height={394} className="relative w-[136px] animate-[pop-in_.5s_ease-out]" />
          </div>
          <h1 className="mt-4 text-center text-[24px] leading-[1.4] font-bold" aria-live="polite">
            오늘의 조각을
            <br />
            은하계에 저장했어요
          </h1>
          <p className="mt-1.5 text-[14px] text-ink-sub">차곡차곡 쌓인 조각들이 빛나는 별자리가 될 거예요</p>
          <div className="mt-auto w-full space-y-3">
            <Button onClick={() => router.push("/galaxy?lit=1")}>은하계로 보러가기</Button>
            <Button variant="outline" onClick={() => router.push("/home")}>
              홈으로 가기
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={isToday ? "오늘의 조각" : `${shortDate(date)}의 조각`} />
      <div className="flex flex-1 flex-col px-5 pb-[43px]">
        {r && (
          <div className="mt-3 flex items-center gap-2.5 px-1">
            <Image src={talismanSquare(r.talisman)} alt="" width={72} height={72} className="h-9 w-9 shrink-0 rounded-[4px] object-cover" />
            <p className="min-w-0 truncate text-[13px] text-ink-sub">
              {TALISMANS[r.talisman].name} 부적 · {TALISMANS[r.talisman].headline}
            </p>
          </div>
        )}
        <h2 className="mt-6 text-[17px] font-bold">{day} 기분은 어땠어요?</h2>
        <p className="mt-1 text-[12px] text-ink-muted">2개까지 고를 수 있어요</p>
        <div className="mt-3 flex max-w-[250px] flex-wrap gap-2">
          {MOODS.map((m) => {
            const on = moods.includes(m);
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                disabled={!on && moods.length >= 2}
                onClick={() => setMoods(on ? moods.filter((x) => x !== m) : [...moods, m])}
                className={`h-[40px] rounded-full border px-[18px] text-[15px] disabled:opacity-40 ${on ? "border-primary bg-primary font-bold text-white" : "border-line text-ink"}`}
              >
                {m}
              </button>
            );
          })}
        </div>
        <h2 className="mt-10 text-[17px] font-bold">{day}의 이야기를 남겨주세요</h2>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 100))}
          placeholder={`${day} 있었던 일과 마음을\n편하게 남겨보세요.`}
          aria-label={`${day}의 기록`}
          className="mt-3 h-[186px] resize-none rounded-[16px] border border-line px-4 py-4 text-[15px] leading-[1.6] outline-none placeholder:text-ink-muted focus:border-primary"
        />
        <p className="mt-2 text-[12px] text-ink-muted tabular-nums">{text.length}/100</p>
        {error && (
          <p role="alert" className="mt-4 text-[13px] text-error">
            저장하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
        <div className="mt-auto pt-6">
          <Button disabled={!text.trim() || saving} onClick={save}>
            저장하기
          </Button>
        </div>
      </div>
    </main>
  );
}
