"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import DarkSheet from "@/components/galaxy/DarkSheet";
import RecordsDrawer from "@/components/galaxy/RecordsDrawer";
import StarMap from "@/components/galaxy/StarMap";
import { ChevronLeftIcon, MenuIcon, PencilIcon } from "@/components/icons";
import { callName } from "@/lib/format";
import { allChats, allDays, fullDate, parseKey, saveMemo, saveToGalaxy, shortDate, todayStar } from "@/lib/records";
import { todayKey, useAppState, type Mood } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

const MOODS: Mood[] = ["차분함", "기쁨", "설렘", "불안", "지침"];

type Mode = "auto" | "saving" | "saved" | "memo" | "lighting" | "lit" | "preview" | "empty";

// 나의 은하계: 하루에 별 하나. 부적을 저장하면 별이 생기고, 메모를 남기면 밝게 빛남
// ?saving=1 부적 화면에서 저장하고 들어옴 · ?memo=1 메모 쓰기로 바로 열기 · ?records=1 기록 모아보기 열기
function Galaxy() {
  const router = useRouter();
  const params = useSearchParams();
  const s = useAppState();
  const today = todayKey();
  const name = callName(s.character?.name ?? "몽이");
  const star = todayStar(s);
  const days = allDays(s);
  const past = Object.fromEntries(Object.entries(days).filter(([k, r]) => k !== today && r.saved));

  // 지난 40일 중 기록이 없는 날 = 부적을 뽑지 않은 빈자리
  const emptyDays: string[] = [];
  for (let i = 1; i <= 40; i++) {
    const d = parseKey(today);
    d.setDate(d.getDate() - i);
    const k = todayKey(d);
    if (!days[k]) emptyDays.push(k);
  }

  const [mode, setMode] = useState<Mode>(params.get("saving") ? "saving" : params.get("memo") ? "memo" : "auto");
  const [selected, setSelected] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(!!params.get("records"));
  const [mood, setMood] = useState<Mood | undefined>(s.days[today]?.memo?.mood);
  const [text, setText] = useState(s.days[today]?.memo?.text ?? "");

  // 부적을 아직 안 뽑았는데 메모를 쓰려고 하면 먼저 뽑기로
  useEffect(() => {
    if (mode === "memo" && star === "none") router.replace("/talisman?need=memo");
  }, [mode, star, router]);

  useEffect(() => {
    if (mode === "saving") {
      const t = setTimeout(() => {
        saveToGalaxy(today);
        setMode("saved");
      }, 1400);
      return () => clearTimeout(t);
    }
    if (mode === "lighting") {
      const t = setTimeout(() => setMode("lit"), 1400);
      return () => clearTimeout(t);
    }
  }, [mode, today]);

  const total = Object.values(days).filter((r) => r.saved).length;
  const brightCount = Object.values(days).filter((r) => r.saved && r.memo).length;
  const pick = (k: string) => {
    if (k === today) {
      setSelected(null);
      setMode("auto");
      return;
    }
    setSelected(k);
    setMode(days[k] ? "preview" : "empty");
  };

  const lightStar = () => {
    if (!text.trim()) return;
    saveMemo(today, text.trim(), mood);
    setMode("lighting");
  };

  let sheet: ReactNode = null;
  if (mode === "saving") {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">부적과 운세를 저장하고 있어요</p>
        <p className="mt-1.5 text-[13px] text-white/75">오늘의 별이 곧 나타나요.</p>
      </DarkSheet>
    );
  } else if (mode === "saved") {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">오늘의 별이 생겼어요</p>
        <p className="mt-1.5 text-[13px] text-white/75">부적과 오늘의 운세를 은하계에 저장했어요.</p>
        <Button className="mt-5" onClick={() => router.push("/fortune")}>
          오늘의 운세 확인하기
        </Button>
        <Button variant="night" className="mt-3 border-white/40 bg-transparent" onClick={() => router.push("/home")}>
          홈으로 가기
        </Button>
        <button type="button" onClick={() => setMode("memo")} className="mx-auto mt-4 block text-[13px] font-bold text-logo">
          지금 메모 남기기 ›
        </button>
      </DarkSheet>
    );
  } else if (mode === "memo" && star !== "none") {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">{shortDate(today)}의 메모</p>
        <p className="mt-4 text-[13px] text-white/75">오늘 기분은 어땠어요? (선택)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mood === m}
              onClick={() => setMood(mood === m ? undefined : m)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] ${mood === m ? "border-primary bg-primary font-bold" : "border-white/25 text-white/85"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-[12px] border border-white/20 px-4 py-3 focus-within:border-logo">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 100))}
            rows={3}
            autoFocus
            placeholder="오늘 있었던 일을 편하게 적어 보세요"
            aria-label="오늘의 메모"
            className="w-full resize-none bg-transparent text-[14px] leading-[1.6] text-white outline-none placeholder:text-white/45"
          />
          <p className="text-right text-[11px] text-white/50 tabular-nums">{text.length}/100</p>
        </div>
        <Button className="mt-4" disabled={!text.trim()} onClick={lightStar}>
          별 밝히기
        </Button>
      </DarkSheet>
    );
  } else if (mode === "lit") {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">오늘의 별이 밝아졌어요</p>
        <button type="button" onClick={() => setMode("memo")} className="mt-4 flex w-full items-center gap-2 rounded-[12px] border border-white/20 px-4 py-3.5 text-left">
          <span className="flex-1 text-[14px]">{s.days[today]?.memo?.text}</span>
          <PencilIcon className="h-5 w-5 shrink-0" />
          <span className="sr-only">메모 고치기</span>
        </button>
        <Button className="mt-4" onClick={() => router.push("/home")}>
          홈으로 가기
        </Button>
      </DarkSheet>
    );
  } else if (mode === "preview" && selected && days[selected]) {
    const r = days[selected];
    sheet = (
      <div className="absolute inset-x-10 bottom-6 z-10 rounded-[16px] border border-white/15 bg-[#232424] px-5 py-4 text-white animate-[pop-in_.2s_ease-out]">
        <p className="text-[15px] font-bold">{fullDate(selected)}</p>
        <p className="mt-1.5 text-[12px] text-white/70">오늘의 부적 · {TALISMANS[r.talisman].name}</p>
        <p className="mt-1 text-[13px] text-white/90">{r.memo?.text ?? "아직 메모가 없어요."}</p>
        <Link href={`/galaxy/day?date=${selected}`} className="mt-3 inline-block text-[13px] font-bold text-logo">
          그날의 기록 보기 ›
        </Link>
      </div>
    );
  } else if (mode === "empty" && selected) {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">이 날은 부적을 뽑지 않았어요</p>
        <p className="mt-1.5 text-[13px] text-white/75">지난 날의 부적은 다시 뽑을 수 없어요.</p>
        <Button className="mt-5" onClick={() => pick(today)}>
          확인
        </Button>
      </DarkSheet>
    );
  } else if (mode === "auto") {
    if (star === "none" || star === "unsaved") {
      sheet = (
        <DarkSheet>
          <p className="text-[17px] font-bold">오늘의 부적을 아직 뽑지 않았어요</p>
          <p className="mt-1.5 text-[13px] text-white/75">부적을 뽑으면 오늘의 별이 생겨요.</p>
          <Button className="mt-5" onClick={() => router.push("/talisman")}>
            오늘의 부적 뽑기
          </Button>
        </DarkSheet>
      );
    } else if (star === "faint") {
      sheet = (
        <DarkSheet>
          <p className="text-[17px] font-bold">오늘의 별이 아직 희미해요</p>
          <p className="mt-1.5 text-[13px] text-white/75">메모를 남기면 밝게 빛나요.</p>
          <Button className="mt-5" onClick={() => setMode("memo")}>
            메모 남기기
          </Button>
        </DarkSheet>
      );
    } else {
      sheet = (
        <div className="absolute inset-x-10 bottom-6 z-10 rounded-[14px] border border-white/15 bg-[#232424]/90 px-4 py-3.5 text-white">
          <p className="text-[14px] font-bold">지금까지 {total}개의 별</p>
          <p className="mt-1 text-[11px] text-white/70">메모로 밝힌 별 {brightCount}개</p>
          <p className="text-[11px] text-white/70">기록할수록 나의 별자리가 채워져요</p>
        </div>
      );
    }
  }

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-black text-white">
      <header className="flex h-14 shrink-0 items-center px-4">
        <button type="button" aria-label="뒤로 가기" onClick={() => router.back()} className="-ml-1 flex h-9 w-9 items-center justify-center">
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold text-logo">나의 은하계</h1>
        <button type="button" aria-label="기록 모아보기" onClick={() => setDrawer(true)} className="ml-auto flex h-9 w-9 items-center justify-center">
          <MenuIcon className="h-6 w-6" />
        </button>
      </header>
      <p className="text-center text-[13px] text-white/85">기록할수록 나를 이해하는 별이 많아져요.</p>

      <div className="mt-[19dvh] px-6">
        <StarMap
          today={today}
          todayState={star}
          days={past}
          emptyDays={emptyDays}
          selected={selected}
          lighting={mode === "lighting"}
          onSelect={pick}
        />
      </div>
      {mode === "lighting" && <p className="sr-only" aria-live="polite">별이 밝아지는 중이에요</p>}

      {sheet}

      <RecordsDrawer open={drawer} onClose={() => setDrawer(false)} days={days} chats={allChats(s)} characterName={name} />
    </main>
  );
}

export default function GalaxyPage() {
  return (
    <Suspense>
      <Galaxy />
    </Suspense>
  );
}
