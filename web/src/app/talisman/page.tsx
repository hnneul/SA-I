"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { RefreshIcon } from "@/components/icons";
import { callName, withSubject } from "@/lib/format";
import { fetchGalaxy, longDate, saveDraw } from "@/lib/records";
import { getState, todayFortune, todayKey, todayTalisman, type TodayTalisman } from "@/lib/store";
import { ELEMENT_STYLE } from "@/lib/sajuMap";
import { fortuneFor, TALISMANS, talismanSquare, type TodayFortune } from "@/mocks/talisman";

// 06-D 오늘의 부적 뽑기 (하루 한 번)
// 결과는 서버가 사주로 먼저 정하고, 뽑기 화면은 연출만 맡음
// "loading" = 이미 뽑았는지 서버에 묻는 중
type Step = "loading" | "idle" | "drawing" | "capsule" | "opening" | "reveal" | "error";

// 부적·기운은 서버 값. 이유 설명은 시트를 열 때 AI 문장(GET /fortunes/today)으로 바꾸고, 그 전·실패 시엔 이 템플릿
function toFortune(r: TodayTalisman, name: string): TodayFortune {
  const my = ELEMENT_STYLE[r.myElement].name;
  const today = ELEMENT_STYLE[r.todayElement].name;
  return {
    ...fortuneFor(r.date),
    talisman: r.talisman,
    myElement: my,
    todayElement: today,
    reason: `오늘은 ${today} 기운이 들어오는 날이라, 내 ${my} 기운과 어떻게 만나는지 봤어요.\n그래서 ${withSubject(name)} ${TALISMANS[r.talisman].name} 부적을 골랐어요.`,
  };
}

function Talisman() {
  const router = useRouter();
  const params = useSearchParams();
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

  // AI 이유 문장은 시트를 처음 열 때만 부름 (안 여는 사람은 크레딧을 안 씀)
  const openReason = () => {
    setReason(true);
    if (aiLoaded) return;
    setAiLoaded(true);
    todayFortune()
      .then((f) => setFortune((p) => p && { ...p, reason: f.reason }))
      .catch(() => setAiLoaded(false));
  };

  // 이번 달 별자리를 아직 안 골랐으면 먼저 고르러 가게 안내 (Figma 02 · 부적 저장 / 별자리 선택 안내)
  const [needPick, setNeedPick] = useState(false);
  const picked = !!params.get("picked");
  // 저장하면 은하계로 가서 점이 생기는 걸 보여줌
  // 별자리는 서버에 있음. 못 물어보면 은하계 화면이 저장할 때 다시 확인함
  const saveToGalaxy = async () => {
    const g = await fetchGalaxy().catch(() => null);
    if (g && !g.constellation) return setNeedPick(true);
    router.push("/galaxy?saving=1");
  };

  if (step === "loading") return <main className="min-h-dvh" />;

  if (step === "error") {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center px-5 pb-8">
          <h1 className="mt-8 text-[20px] font-bold">부적을 불러오지 못했어요</h1>
          <p className="mt-2 text-[13px] text-ink-sub">인터넷 연결을 확인하고 다시 불러와 주세요.</p>
          <div className="relative mt-[62px] flex h-[376px] w-[376px] items-center justify-center">
            <span
              className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }}
            />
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
        <div className="flex flex-1 flex-col items-center px-5 pb-[43px]">
          <p className="mt-5 text-[13px] text-ink-sub">{longDate(key)}</p>
          <div className="relative mt-8 origin-bottom animate-[unfold_.5s_ease-out]">
            <div
              className="absolute -inset-14 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,230,170,0.3) 42%, rgba(255,255,255,0) 70%)" }}
            />
            <Image src={talismanSquare(t.id)} alt={`${t.name} 부적`} width={480} height={488} priority className="relative w-[268px]" />
          </div>
          <h1 className="relative mt-12 text-[20px] font-bold" aria-live="polite">
            {t.headline}
          </h1>
          <p className="relative mt-2 text-[13px] text-ink-sub">{t.tip}</p>
          {alreadySaved ? (
            <p className="mt-4 text-[12px] text-ink-sub">오늘의 부적은 이미 뽑았어요. 내일 새 부적이 나와요.</p>
          ) : (
            <button type="button" onClick={openReason} className="mt-4 text-[13px] font-bold text-primary-dark">
              이 부적이 나온 이유 보기 ›
            </button>
          )}
          <div className="mt-auto w-full pt-8">
            {!alreadySaved && (
              <p className="mb-3 text-center text-[12px] text-ink-sub">
                {picked ? "별자리를 골랐어요. 이제 부적을 저장할 수 있어요." : "오늘의 부적은 나의 은하계에 모여요"}
              </p>
            )}
            {alreadySaved ? (
              <Button onClick={() => router.push("/galaxy")}>나의 은하계 보러 가기</Button>
            ) : (
              <Button onClick={saveToGalaxy}>오늘의 부적 저장하기</Button>
            )}
          </div>
        </div>

        {needPick && (
          <div
            className="fixed inset-0 z-50 mx-auto flex max-w-app items-center justify-center px-6"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="pick-title"
          >
            <div className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]" onClick={() => setNeedPick(false)} />
            <div className="relative w-full rounded-[24px] bg-white px-5 pt-6 pb-4 text-center animate-[pop-in_.2s_ease-out]">
              <Image src="/images/mascot/orb-ring.webp" alt="" width={120} height={120} className="mx-auto h-10 w-auto" />
              <h2 id="pick-title" className="mt-3 text-[20px] font-bold">
                캐릭터를 먼저 선택해 주세요
              </h2>
              <p className="mt-2 text-[13px] leading-[1.6] text-ink-sub">
                나의 은하계에서 이번 달 함께할
                <br />
                별자리 캐릭터를 골라 주세요
              </p>
              <Button className="mt-5" onClick={() => router.push("/galaxy?pick=1")}>
                캐릭터 선택하러 가기
              </Button>
              <button type="button" onClick={() => setNeedPick(false)} className="mt-2 h-10 w-full text-[14px] font-bold text-primary-dark">
                나중에
              </button>
            </div>
          </div>
        )}

        <BottomSheet open={reason} onClose={() => setReason(false)}>
          <h2 className="text-[18px] font-bold">이 부적이 나온 이유</h2>
          <div className="mt-3 flex gap-2">
            <span className="rounded-full border border-primary px-3 py-1.5 text-[13px] text-ink-sub">나의 기운 · {fortune.myElement}</span>
            <span className="rounded-full border border-primary px-3 py-1.5 text-[13px] text-ink-sub">오늘의 기운 · {fortune.todayElement}</span>
          </div>
          <p className="mt-4 text-[13px] leading-[1.65] whitespace-pre-line text-ink-sub">{fortune.reason}</p>
          <p className="mt-3 text-[13px] leading-[1.65] text-ink-sub">부적은 내 사주와 오늘의 기운으로 정해져서, 같은 날에도 사람마다 달라요.</p>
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
            <span
              className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }}
            />
            <Image
              src={step === "opening" ? "/images/talisman/capsule-open.webp" : "/images/talisman/capsule.webp"}
              alt=""
              width={180}
              height={180}
              className="relative w-[240px] mix-blend-multiply animate-[drop-bounce_.6s_ease-out]"
            />
          </button>
          <div className="mt-auto w-full pt-8">
            <Button disabled={step === "opening"} onClick={() => setStep("opening")}>
              캡슐 열기
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // 06-D 뽑기 전 / 뽑는 중 (Figma 11.19): 뽑는 중에는 화면을 어둡게 덮고 가운데에 "부적 뽑는 중"
  const drawing = step === "drawing";
  return (
    <main className="relative flex min-h-dvh flex-col">
      <Header back title="오늘의 부적" />
      <div className="flex flex-1 flex-col items-center px-5 pb-8">
        <h1 className="mt-4 text-[20px] font-bold" aria-live="polite">
          {drawing ? `${withSubject(name)} 부적을 고르고 있어요` : "오늘의 부적을 뽑아 볼까요?"}
        </h1>
        <p className="mt-1.5 text-center text-[13px] leading-[1.4] text-ink-sub">
          {drawing ? "두근두근, 잠깐만 기다려 주세요" : "하루 한 번 · 부적은 내 사주와 오늘의 기운으로 정해져요"}
        </p>
        <div className="relative mt-6 flex flex-col items-center">
          <span
            className="absolute inset-x-4 top-10 bottom-0 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(185,239,227,0.8) 0%, rgba(255,255,255,0) 65%)" }}
          />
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
            <Image
              src="/images/talisman/capsule.webp"
              alt=""
              width={40}
              height={40}
              className="relative -mt-4 w-16 mix-blend-multiply animate-[drop-bounce_.6s_ease-out_.5s_both]"
            />
          )}
        </div>
        {!drawing && (
          <div className="mt-auto w-full pt-6">
            <Button onClick={start}>부적 뽑기</Button>
          </div>
        )}
      </div>
      {drawing && (
        <div className="absolute inset-0 z-10 flex items-center bg-black/40 px-6 animate-[fade-in_.2s_ease-out]" role="status">
          <div className="flex h-14 w-full items-center justify-center gap-1.5 rounded-[20px] bg-primary text-[19px] font-bold text-white">
            <RefreshIcon className="h-4 w-4 animate-spin" /> 부적 뽑는 중
          </div>
        </div>
      )}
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
