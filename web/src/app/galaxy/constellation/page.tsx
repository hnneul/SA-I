"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import { GALAXY_BG } from "@/components/galaxy/StarMap";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { characterImagePath } from "@/lib/characterAssets";
import { ZODIAC_LABEL, type Zodiac } from "@/lib/characters";
import { useAppState } from "@/lib/store";

const ZODIACS = Object.keys(ZODIAC_LABEL) as Zodiac[];

// 09 · 별자리 선택 (피그마 「○○자리 / 선택 중」 1724:*): 이번 달 함께 이어 갈 별자리를 하나 고름. 달마다 한 번
// ?next= 고른 뒤 돌아갈 곳 (부적 저장·조각 쓰기 중에 들어온 경우). 없으면 은하계
function Picker() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const dest = next?.startsWith("/") ? next : "/galaxy";
  const character = useAppState().character;
  const element = character?.element ?? "water";
  const [i, setI] = useState(Math.max(0, ZODIACS.indexOf(character?.zodiac ?? "rat")));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const zodiac = ZODIACS[i];
  const label = ZODIAC_LABEL[zodiac];

  const choose = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/galaxy/constellation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ zodiac }) });
      // 409 = 다른 기기에서 이미 고름 → 그대로 이어 감
      if (res.status === 409) return router.replace(dest);
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError("별자리를 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden text-white" style={{ background: GALAXY_BG }}>
      <header className="flex h-14 shrink-0 items-center px-4">
        <button type="button" aria-label="뒤로 가기" onClick={() => router.back()} className="-ml-1 flex h-9 w-9 items-center justify-center">
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold text-logo">나의 은하계</h1>
      </header>
      <p className="text-center text-[13px] text-white/85">이번 달 함께 이어 갈 별자리를 골라 보세요</p>

      {/* 고르는 중인 별자리 윤곽 */}
      <div className="relative mx-auto mt-[6dvh] flex w-full max-w-[402px] flex-1 items-center justify-center px-[46px]">
        <span className="absolute top-0 left-[46px] rounded-full border border-white/30 bg-black/20 px-3 py-1 text-[12px] font-semibold">
          {String(i + 1).padStart(2, "0")} / 12
        </span>
        <ArrowButton label="이전 별자리" onClick={() => setI((i + 11) % 12)} side="left" />
        <Image key={zodiac} src={`/images/constellations/${zodiac}.png`} alt={`${label}자리`} width={160} height={190} unoptimized className="h-[180px] w-auto animate-[fade-in_.25s_ease-out] object-contain" />
        <ArrowButton label="다음 별자리" onClick={() => setI((i + 1) % 12)} side="right" />
      </div>

      <section className="mx-[15px] mt-4 rounded-[20px] border border-white/15 bg-white/10 px-3 pt-2.5 pb-3 backdrop-blur-sm">
        <h2 className="px-2.5 text-[15px] font-bold">십이지신 별자리</h2>
        <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup" aria-label="십이지신 별자리">
          {ZODIACS.map((z, k) => (
            <button
              key={z}
              type="button"
              role="radio"
              aria-checked={k === i}
              onClick={() => setI(k)}
              className={`flex h-[67px] flex-col items-center justify-center rounded-[14px] border bg-white/10 ${k === i ? "border-2 border-[#9ff5ee] bg-white/20" : "border-white/15"}`}
            >
              <Image src={characterImagePath(element, z)} alt="" width={48} height={60} className="-my-1 h-[50px] w-auto" />
              <span className="mt-0.5 text-[12px] font-semibold">{ZODIAC_LABEL[z]}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="px-6 pt-4 pb-[max(env(safe-area-inset-bottom),26px)]">
        {error && <p className="mb-2 text-center text-[13px] text-[#ffd0d0]">{error}</p>}
        <Button variant="glass" className="h-14 text-[17px] font-bold" disabled={busy} onClick={choose}>
          이 별자리 선택하기
        </Button>
      </div>

      {done && (
        // 피그마 「별자리 선택 완료」 1113:8791
        <div className="fixed inset-0 z-50 mx-auto flex max-w-app items-center justify-center px-[30px]">
          <div className="absolute inset-0 bg-black/50 animate-[fade-in_.2s_ease-out]" />
          <div role="alertdialog" aria-modal="true" aria-labelledby="picked-title" className="relative w-full rounded-[28px] bg-[#0b2340] px-7 pt-8 pb-7 text-center animate-[pop-in_.2s_ease-out]">
            <div className="relative mx-auto h-[150px] w-[150px]">
              <span className="absolute inset-[14px] rounded-full border border-white/20" />
              <span className="absolute top-[52%] -left-9 text-[16px] text-[#d9c8ff]">✦</span>
              <span className="absolute top-[66%] -right-8 text-[13px] text-[#d9c8ff]">✦</span>
              <Image src={characterImagePath(element, zodiac)} alt="" width={172} height={215} className="absolute bottom-0 left-1/2 h-[172px] w-auto -translate-x-1/2" />
            </div>
            <h2 id="picked-title" className="mt-5 text-[22px] font-bold">
              {label}자리를 선택했어요
            </h2>
            <p className="mt-2 text-[14px] text-white/75">나의 은하계에서 함께할 별이에요.</p>
            <button type="button" onClick={() => router.replace(dest)} className="mt-7 h-[52px] w-full rounded-2xl bg-[#0aa59e] text-[17px] font-bold active:bg-[#08908a]">
              확인
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function ArrowButton({ label, onClick, side }: { label: string; onClick: () => void; side: "left" | "right" }) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/2 ${side === "left" ? "left-[31px]" : "right-[31px]"} flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/30`}
    >
      <Icon className="h-5 w-5" strokeWidth={2.5} />
    </button>
  );
}

export default function ConstellationPage() {
  return (
    <Suspense>
      <Picker />
    </Suspense>
  );
}
