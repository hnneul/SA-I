"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { ConstellationRequired, dayRecord, saveMemo, saveToday } from "@/lib/records";
import { todayKey, type Mood } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

const MOODS: Mood[] = ["차분함", "기쁨", "설렘", "불안", "지침"];

// 06-C 하루 조각: 그날 기분 + 메모 쓰기·고치기 → 오늘이면 저장 완료 화면
function MemoEdit() {
  const router = useRouter();
  const today = todayKey();
  const date = useSearchParams().get("date") ?? today;
  const r = dayRecord(date);
  const [mood, setMood] = useState<Mood | undefined>(r?.memo?.mood);
  const [text, setText] = useState(r?.memo?.text ?? "");
  const [done, setDone] = useState(false);

  // 부적을 아직 안 뽑은 날이면 먼저 뽑기로
  useEffect(() => {
    if (!r) router.replace("/talisman?need=memo");
  }, [r, router]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const save = async () => {
    if (!text.trim() || saving) return;
    // 서버는 오늘 조각만 받음. 지난 날 고치기는 아직 이 기기에만 저장
    // ponytail: 지난 날 조각 수정 API(PATCH /api/galaxy/:date)가 생기면 같이 보냄
    if (date !== today) {
      saveMemo(date, text.trim(), mood);
      router.replace(`/galaxy/day?date=${date}&edited=1`);
      return;
    }
    setSaving(true);
    setError(false);
    try {
      await saveToday({ mood: mood ?? null, memo: text.trim() });
      setDone(true);
    } catch (e) {
      // 이번 달 별자리부터 고르고 다시 쓰러 돌아옴
      if (e instanceof ConstellationRequired) return router.push(`/galaxy/constellation?next=${encodeURIComponent(`/galaxy/memo?date=${date}`)}`);
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back onBack={() => router.replace("/home")} title="하루 조각" />
        <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
          <Image src="/images/mascot/orb-ring.webp" alt="" width={120} height={120} priority className="w-[110px] animate-[float_3s_ease-in-out_infinite]" />
          <h1 className="mt-8 text-[24px] leading-[1.4] font-bold" role="status">
            오늘의 조각을
            <br />
            은하계에 저장했어요
          </h1>
          <p className="mt-2 text-[13px] text-ink-sub">차곡차곡 쌓인 조각들이 빛나는 별자리가 될 거예요</p>
        </div>
        <div className="flex flex-col gap-3 px-5 pb-8">
          <Button onClick={() => router.replace("/galaxy?lit=1")}>은하계로 보러가기</Button>
          <Button variant="outline" onClick={() => router.replace("/home")}>
            홈으로 가기
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="하루 조각" />
      <div className="flex flex-1 flex-col px-5 pt-2 pb-8">
        {r && (
          <p className="px-1 text-[13px] text-ink-sub">
            {TALISMANS[r.talisman].name} 부적 · {TALISMANS[r.talisman].headline}
          </p>
        )}
        <h2 className="mt-6 text-[17px] font-bold">오늘 기분은 어땠어요?</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mood === m}
              onClick={() => setMood(mood === m ? undefined : m)}
              className={`h-10 rounded-full border px-4 text-[14px] ${mood === m ? "border-primary bg-primary font-bold text-white" : "border-line text-ink"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <h2 className="mt-12 text-[17px] font-bold">오늘을 기록해 주세요</h2>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 100))}
          placeholder={"오늘 있었던 일과 마음을\n편하게 남겨보세요."}
          aria-label="오늘의 기록"
          className="mt-3 h-[200px] resize-none rounded-[14px] border border-line px-4 py-3.5 text-[15px] leading-[1.6] outline-none placeholder:text-ink-muted focus:border-primary"
        />
        <p className="mt-2 text-[12px] text-ink-muted tabular-nums">{text.length}/100</p>
        {error && (
          <p role="alert" className="mt-4 text-[13px] text-error">
            저장하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
        <Button className="mt-auto" disabled={!text.trim() || saving} onClick={save}>
          오늘의 조각 저장하기
        </Button>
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
