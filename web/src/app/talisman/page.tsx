"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Header from "@/components/Header";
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
    // 기운 이름은 칩에만. 관계 → 고른 이유 → 오늘 해 볼 일
    reason: `오늘의 기운이 내 기운과 어떻게 만나는지 살펴봤어요.\n그래서 ${withSubject(name)} ${TALISMANS[r.talisman].name} 부적을 골랐어요.\n${TALISMANS[r.talisman].tip}`,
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
    }, 1330);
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
          <h1 className="mt-6 text-[22px] leading-[1.35] font-bold">부적을 불러오지 못했어요</h1>
          <p className="mt-2 text-[14px] text-ink-sub">인터넷 연결을 확인하고 다시 불러와 주세요.</p>
          <div className="relative mt-[86px] flex h-[340px] w-[340px] items-center justify-center">
            <span
              className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }}
            />
            <Image src="/images/talisman/capsule.webp" alt="" width={260} height={260} className="relative w-[260px] mix-blend-multiply" />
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
      <main className="flex min-h-dvh flex-col animate-[fade-in_.7s_ease-in-out]">
        <Header back onBack={() => router.push("/home")} title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center px-5 pb-[43px]">
          <p className="mt-6 text-[13px] font-medium text-ink-sub">{longDate(key)}</p>
          <div className="relative mt-[47px]">
            <div
              className="absolute -inset-14 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,230,170,0.3) 42%, rgba(255,255,255,0) 70%)" }}
            />
            <Image src={talismanSquare(t.id)} alt={`${t.name} 부적`} width={480} height={488} priority className="relative w-[304px]" />
          </div>
          <h1 className="relative mt-[42px] text-[22px] leading-[1.35] font-bold" aria-live="polite">
            {t.headline}
          </h1>
          <div className="mt-2 flex gap-2">
            <Chip>내 기운 · {fortune.myElement}</Chip>
            <Chip>오늘 기운 · {fortune.todayElement}</Chip>
          </div>
          <button type="button" onClick={openReason} className="mt-[11px] text-[13px] font-bold text-primary-dark">
            {withSubject(name)} 고른 이유 ›
          </button>
          <div className="mt-auto w-full pt-8">
            <p className="mb-2 text-center text-[13px] font-medium text-ink-sub">
              {alreadySaved
                ? "오늘의 부적은 이미 뽑았어요. 내일 새 부적이 나와요."
                : picked
                  ? "별자리를 골랐어요. 이제 부적을 저장할 수 있어요."
                  : "오늘의 부적은 나의 은하계에 모여요"}
            </p>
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
          <h2 className="text-[22px] leading-[1.35] font-bold">{withSubject(name)} 고른 이유</h2>
          <div className="mt-[14px] flex gap-2">
            <Chip>내 기운 · {fortune.myElement}</Chip>
            <Chip>오늘 기운 · {fortune.todayElement}</Chip>
          </div>
          <p className="mt-[14px] text-[14px] leading-[1.5] whitespace-pre-line text-ink-sub">{fortune.reason}</p>
          {/* 시트에서 바로 저장까지 (이미 저장한 날은 닫기만) */}
          <Button
            className="mt-[14px]"
            onClick={() => {
              setReason(false);
              if (!alreadySaved) saveToGalaxy();
            }}
          >
            {alreadySaved ? "확인" : "오늘의 부적 저장하기"}
          </Button>
        </BottomSheet>
      </main>
    );
  }

  // 캡슐 열기 (시안 「뽑는 모션」): 누르면 캡슐이 1.3배로 커지고 흰 빛이 채운 뒤 공개 화면이 스며듦 (cap-zoom 등 1.33초)
  if (step === "capsule" || step === "opening") {
    const open = step === "opening";
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="오늘의 부적" />
        <div className="flex flex-1 flex-col items-center px-5 pb-8">
          <div className={`flex flex-col items-center ${open ? "animate-[dim-out_1.33s_both]" : ""}`}>
            <h1 className="mt-6 text-[22px] leading-[1.35] font-bold" aria-live="polite">
              부적이 나왔어요!
            </h1>
            <p className="mt-2 text-[14px] text-ink-sub">캡슐을 눌러 열어 보세요</p>
          </div>
          <button
            type="button"
            aria-label="캡슐 열기"
            onClick={() => setStep("opening")}
            disabled={open}
            className="relative mt-[86px] flex h-[340px] w-[340px] items-center justify-center"
          >
            <span
              className={`absolute inset-0 rounded-full ${open ? "animate-[glow-grow_1.33s_both]" : ""}`}
              style={{ background: "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,255,255,0) 68%)" }}
            />
            <Image
              src="/images/talisman/capsule.webp"
              alt=""
              width={260}
              height={260}
              className={`relative w-[260px] mix-blend-multiply ${open ? "animate-[cap-zoom_1.33s_both]" : "animate-[drop-bounce_.6s_ease-out]"}`}
            />
            {open && (
              <span
                className="absolute h-[290px] w-[290px] rounded-full animate-[light-in_1.33s_both]"
                style={{ background: "radial-gradient(circle, #fff 0%, rgba(255,253,242,0.9) 60%, rgba(255,247,217,0) 100%)" }}
              />
            )}
          </button>
        </div>
      </main>
    );
  }

  // 06-D 뽑기 전 / 뽑는 중 (시안 1824:10153): 뽑는 중에는 위쪽만 흐리게, 기계는 선명하게, 아래에 스피너 + 문구
  const drawing = step === "drawing";
  const blur = `transition-[filter] duration-300 ${drawing ? "blur-[6px]" : ""}`;
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="오늘의 부적" className={blur} />
      <div className="flex flex-1 flex-col items-center px-5 pb-8">
        <div className={`flex flex-col items-center ${blur}`}>
          <h1 className="mt-6 text-[22px] leading-[1.35] font-bold">오늘의 부적을 뽑아 볼까요?</h1>
          <p className="mt-2 text-center text-[13px] leading-[1.4] font-medium text-ink-sub">
            하루 한 번 · 부적은 내 사주와 오늘의 기운으로 정해져요
          </p>
        </div>
        <div className="relative mt-[62px] flex flex-col items-center">
          <span
            className="absolute top-[168px] left-1/2 h-[336px] w-[336px] -translate-x-1/2 -translate-y-1/2 rounded-full"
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
              className="relative w-11 mix-blend-multiply animate-[drop-bounce_.6s_ease-out_.5s_both]"
            />
          )}
        </div>
        {drawing ? (
          <div className="mt-6 flex flex-col items-center animate-[fade-in_.2s_ease-out]" role="status">
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-mint-100 border-t-primary" />
            <p className="mt-7 text-[20px] font-bold">{withSubject(name)} 부적을 고르고 있어요</p>
          </div>
        ) : (
          <div className="mt-auto w-full pt-6">
            <Button onClick={start}>부적 뽑기</Button>
          </div>
        )}
      </div>
    </main>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-2xl border border-primary px-3 py-[7px] text-[14px] text-ink-sub">{children}</span>;
}

export default function TalismanPage() {
  return (
    <Suspense>
      <Talisman />
    </Suspense>
  );
}
