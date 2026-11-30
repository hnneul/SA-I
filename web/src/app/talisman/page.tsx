"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { RefreshIcon } from "@/components/icons";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import { callName, withSubject } from "@/lib/format";
import { longDate, saveDraw } from "@/lib/records";
import { getState, todayFortune, todayKey, todayTalisman, type TodayTalisman } from "@/lib/store";
import { ELEMENTS } from "@/mocks/saju";
import { fortuneFor, TALISMANS, type TodayFortune } from "@/mocks/talisman";

// 06-D 오늘의 부적 뽑기 (하루 한 번)
// 결과는 서버가 사주로 먼저 정하고, 뽑기 화면은 연출만 맡음
// "loading" = 이미 뽑았는지 서버에 묻는 중
type Step = "loading" | "idle" | "drawing" | "capsule" | "opening" | "reveal" | "error";

// 부적·기운은 서버 값. 이유 설명은 시트를 열 때 AI 운세(GET /fortunes/today)로 바꾸고, 그 전·실패 시엔 이 템플릿
function toFortune(r: TodayTalisman, name: string): TodayFortune {
  const my = ELEMENTS[r.myElement].name;
  const today = ELEMENTS[r.todayElement].name;
  return {
    ...fortuneFor(r.date),
    talisman: r.talisman,
    myElement: my,
    todayElement: today,
    reason: `오늘은 ${today} 기운이 들어오는 날이라, 내 ${my} 기운과 어떻게 만나는지 봤어요.\n그래서 ${withSubject(name)} ${TALISMANS[r.talisman].name} 부적을 골랐어요.`,
    personalized: false,
  };
}

// ?need=memo 이면 메모를 남기려다 들어온 것 (뽑기 전 안내 문구가 바뀜)
function Talisman() {
  const router = useRouter();
  const needMemo = useSearchParams().get("need") === "memo";
  const s = getState();
  const name = callName(s.character?.name ?? "몽이");
  const key = todayKey();
  const alreadyDrawn = s.talismanDate === key;
  // 뽑고 은하계에 저장까지 했으면 "이미 뽑았어요" 화면
  const alreadySaved = alreadyDrawn && !!s.days[key]?.saved;
  const [step, setStep] = useState<Step>("loading");
  const [fortune, setFortune] = useState<TodayFortune | null>(null);
  const [reason, setReason] = useState(false);
  const [aiLoaded, setAiLoaded] = useState(false);
  const drag = useRef<number | null>(null);

  // 이미 뽑고 저장까지 했으면 연출 없이 결과
  useEffect(() => {
    todayTalisman()
      .then((r) => {
        // 저장 안 하고 나갔던 날은 뽑기 전부터. 다시 뽑아도 서버가 같은 부적을 돌려줌
        if (!r || !getState().days[key]?.saved) return setStep("idle");
        saveDraw(key, r.talisman);
        setFortune(toFortune(r, name));
        setStep("reveal");
      })
      .catch(() => setStep("error"));
  }, [key, name]);

  const start = async () => {
    if (step !== "idle") return;
    setStep("drawing");
    try {
      const [r] = await Promise.all([todayTalisman("POST"), new Promise((r) => setTimeout(r, 1200))]);
      setFortune(toFortune(r!, name));
      setStep("capsule");
    } catch {
      setStep("error");
    }
  };

  useEffect(() => {
    if (step !== "opening" || !fortune) return;
    const t = setTimeout(() => {
      saveDraw(key, fortune.talisman);
      setStep("reveal");
    }, 700);
    return () => clearTimeout(t);
  }, [step, fortune, key]);

  // AI 운세는 이유 시트를 처음 열 때만 부름 (안 여는 사람은 크레딧을 안 씀)
  const openReason = () => {
    setReason(true);
    if (aiLoaded) return;
    setAiLoaded(true);
    todayFortune()
      .then((f) => setFortune((p) => p && { ...p, ...f }))
      .catch(() => setAiLoaded(false));
  };

  // 저장하면 은하계로 가서 "오늘의 부적을 은하계에 저장했어요" 토스트를 보여줌
  const saveToGalaxy = () => router.push("/galaxy?saving=1");

  if (step === "loading") return <main className="min-h-dvh" />;

  if (step === "error") {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center px-5 pb-8">
          <h1 className="mt-8 text-[20px] font-bold">부적을 불러오지 못했어요</h1>
          <p className="mt-2 text-[13px] text-ink-sub">인터넷 연결을 확인하고 다시 불러와 주세요.</p>
          <div className="relative mt-[62px] flex h-[376px] w-[376px] items-center justify-center">
            <span className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }} />
            <Image src="/images/talisman/capsule.webp" alt="" width={240} height={240} className="relative w-[240px] mix-blend-multiply" />
          </div>
          <div className="mt-auto w-full pt-8">
            <Button onClick={() => setStep("idle")}>다시 불러오기</Button>
          </div>
        </div>
      </main>
    );
  }

  if (step === "reveal" && fortune) {
    const t = TALISMANS[fortune.talisman];
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back onBack={() => router.push("/home")} title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center max-h-[764px] px-5 pb-[46px]">
          {/* 간격은 피그마 06-D 부적 공개(653:30440) 기준. 최대 높이 764 = 화면 820 - 헤더 56, 창이 더 길어도 버튼이 내려가지 않게 */}
          <p className="mt-6 text-[13px] text-ink-sub">{longDate(key)}</p>
          <div className="mt-6 origin-bottom animate-[unfold_.5s_ease-out]">
            <TalismanCardImage id={t.id} width={226} glow priority />
          </div>
          <h1 className="relative mt-6 text-[20px] font-bold" aria-live="polite">
            {t.headline}
          </h1>
          <p className="relative mt-2 text-[13px] text-ink-sub">{t.tip}</p>
          {alreadySaved ? (
            <p className="mt-4 flex items-center gap-1 text-[12px] text-ink-sub">
              <Image src="/images/icons/galaxy.webp" alt="" width={14} height={14} className="w-3.5" />
              오늘의 부적은 이미 뽑았어요. 내일 새 부적이 나와요.
            </p>
          ) : (
            <>
              <button type="button" onClick={openReason} className="mt-4 text-[13px] font-bold text-primary-dark">
                이 부적이 나온 이유 보기 ›
              </button>
              <div className="mt-auto flex w-full flex-col items-center pt-8">
                <p className="mb-2 flex items-center gap-1 text-[12px] text-ink-sub">
                  <Image src="/images/icons/galaxy.webp" alt="" width={14} height={14} className="w-3.5" />
                  오늘의 부적은 나의 은하계에 모여요
                </p>
                <Button onClick={saveToGalaxy}>오늘의 부적 저장하기</Button>
              </div>
            </>
          )}
        </div>

        <BottomSheet open={reason} onClose={() => setReason(false)}>
          <h2 className="text-[18px] font-bold">이 부적이 나온 이유</h2>
          <div className="mt-3 flex gap-2">
            <span className="rounded-full border border-line px-3 py-1.5 text-[13px]">나의 기운 · {fortune.myElement}</span>
            <span className="rounded-full border border-line px-3 py-1.5 text-[13px]">오늘의 기운 · {fortune.todayElement}</span>
          </div>
          <p className="mt-4 text-[13px] leading-[1.65] whitespace-pre-line text-ink">{fortune.reason}</p>
          <p className="mt-3 text-[13px] leading-[1.65] text-ink-sub">
            {fortune.personalized
              ? "메모와 저장한 대화의 주제만 참고하고, 원문은 보여 주지 않아요."
              : "부적은 내 사주와 오늘의 기운으로 정해져서, 같은 날에도 사람마다 달라요."}
          </p>
          <Button
            className="mt-5"
            onClick={() => {
              setReason(false);
              saveToGalaxy();
            }}
          >
            확인
          </Button>
        </BottomSheet>
      </main>
    );
  }

  if (step === "capsule" || step === "opening") {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center px-5 pb-8">
          <h1 className="mt-8 text-[20px] font-bold" aria-live="polite">
            부적이 나왔어요!
          </h1>
          <p className="mt-2 text-[13px] text-ink-sub">캡슐을 눌러 열어 보세요</p>
          <button
            type="button"
            aria-label="캡슐 열기"
            onClick={() => setStep("opening")}
            disabled={step === "opening"}
            className="relative mt-[62px] flex h-[376px] w-[376px] items-center justify-center"
          >
            <span className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }} />
            <Image
              src={step === "opening" ? "/images/talisman/capsule-open.webp" : "/images/talisman/capsule.webp"}
              alt=""
              width={180}
              height={180}
              className="relative w-[240px] mix-blend-multiply animate-[drop-bounce_.6s_ease-out]"
            />
          </button>
          <p className="-mt-[70px] rounded-full border border-line px-4 py-2 text-[12px] text-ink-sub">캡슐을 눌러도 열려요</p>
          <div className="mt-auto w-full pt-8">
            <Button disabled={step === "opening"} onClick={() => setStep("opening")}>
              캡슐 열기
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const drawing = step === "drawing";
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="오늘의 부적" />
      <div className="flex flex-1 flex-col items-center px-5 pb-8">
        <h1 className="mt-8 text-[20px] font-bold" aria-live="polite">
          {drawing ? `${withSubject(name)} 부적을 고르고 있어요` : needMemo ? "오늘의 부적을 먼저 뽑아 주세요" : "오늘의 부적을 뽑아 볼까요?"}
        </h1>
        <p className="mt-2 text-center text-[13px] leading-[1.55] text-ink-sub">
          {drawing ? (
            "두근두근, 잠깐만 기다려 주세요"
          ) : needMemo ? (
            <>
              부적을 뽑은 뒤, 오늘의 메모를
              <br />
              은하계에 남길 수 있어요
            </>
          ) : (
            <>
              손잡이를 돌리거나 아래 버튼을 누르면
              <br />
              {withSubject(name)} 내 사주에 맞는 부적을 골라 줘요
            </>
          )}
        </p>
        {/* 기계를 오른쪽으로 끌면(손잡이 돌리기) 뽑기 시작 */}
        <div
          className="relative mt-6 flex touch-pan-y flex-col items-center select-none"
          onPointerDown={(e) => (drag.current = e.clientX)}
          onPointerUp={(e) => {
            if (drag.current !== null && e.clientX - drag.current > 40) start();
            drag.current = null;
          }}
          onPointerCancel={() => (drag.current = null)}
        >
          <span className="absolute inset-x-4 top-10 bottom-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(185,239,227,0.8) 0%, rgba(255,255,255,0) 65%)" }} />
          <Image
            src="/images/talisman/machine.webp"
            alt="부적 뽑기 기계"
            width={220}
            height={260}
            priority
            draggable={false}
            className={`relative w-[320px] mix-blend-multiply ${drawing ? "animate-[shake_.6s_ease-in-out_2]" : "animate-[breathe_2s_ease-in-out_infinite]"}`}
          />
          {drawing && (
            <Image src="/images/talisman/capsule.webp" alt="" width={40} height={40} className="relative -mt-4 w-16 mix-blend-multiply animate-[drop-bounce_.6s_ease-out_.5s_both]" />
          )}
        </div>
        {!drawing && (
          <>
            <p className="mt-7 rounded-full border border-line px-4 py-2 text-[12px] text-ink-sub">손잡이를 오른쪽으로 돌려도 돼요</p>
            <p className="mt-4 text-[12px] text-ink-muted">하루 한 번 · 부적은 내 사주와 오늘의 기운으로 정해져요</p>
          </>
        )}
        <div className="mt-auto w-full pt-6">
          <Button aria-disabled={drawing} onClick={drawing ? undefined : start} className={drawing ? "cursor-default" : ""}>
            {drawing ? (
              <>
                <RefreshIcon className="h-4 w-4 animate-spin" /> 부적 뽑는 중
              </>
            ) : (
              "부적 뽑기"
            )}
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function TalismanPage() {
  return (
    <Suspense>
      <Talisman />
    </Suspense>
  );
}
