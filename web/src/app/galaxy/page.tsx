"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import DarkSheet from "@/components/galaxy/DarkSheet";
import RecordsDrawer from "@/components/galaxy/RecordsDrawer";
import StarMap from "@/components/galaxy/StarMap";
import { ChevronLeftIcon, MenuIcon } from "@/components/icons";
import { callName } from "@/lib/format";
import { allChats, allDays, fullDate, parseKey, saveToGalaxy, todayStar } from "@/lib/records";
import { todayKey, useAppState } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

type Mode = "auto" | "saving" | "saved" | "lighting" | "preview" | "empty";

// 나의 은하계: 하루에 별 하나. 부적을 저장하면 별이 생기고, 메모를 남기면 밝게 빛남
// ?saving=1 부적 화면에서 저장하고 들어옴 · ?lit=1 하루 조각 저장 뒤 별 밝히기 · ?records=1 기록 모아보기 열기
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

  const [mode, setMode] = useState<Mode>(params.get("saving") ? "saving" : params.get("lit") ? "lighting" : "auto");
  const [selected, setSelected] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(!!params.get("records"));

  useEffect(() => {
    if (mode === "saving") {
      const t = setTimeout(() => {
        saveToGalaxy(today);
        setMode("saved");
      }, 1400);
      return () => clearTimeout(t);
    }
    if (mode === "lighting") {
      const t = setTimeout(() => setMode("auto"), 1400);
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
        <Button className="mt-5" onClick={() => router.push("/galaxy/memo")}>
          오늘의 조각 남기러 가기
        </Button>
        <Button variant="night" className="mt-3 border-white/40 bg-transparent" onClick={() => router.push("/home")}>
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
          <Button className="mt-5" onClick={() => router.push("/galaxy/memo")}>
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
