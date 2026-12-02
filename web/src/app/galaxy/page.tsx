"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Constellation from "@/components/galaxy/Constellation";
import RecordsDrawer from "@/components/galaxy/RecordsDrawer";
import ShootingStars, { Shot } from "@/components/galaxy/ShootingStars";
import { ChevronLeftIcon, ChevronRightIcon, MenuIcon } from "@/components/icons";
import { ZODIAC_LABEL, type Zodiac } from "@/lib/characters";
import { CONSTELLATIONS } from "@/lib/constellations";
import { allDays, ConstellationRequired, fetchGalaxy, parseKey, saveDay, shortDate, type GalaxyMonth } from "@/lib/records";
import { todayKey, useAppState } from "@/lib/store";

const ZODIACS: Zodiac[] = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"];

// Figma 11.19 은하계 배경 (가운데 은은한 청록 빛)
const GALAXY_BG =
  "radial-gradient(ellipse 55% 30% at 50% 50%, rgba(40,170,150,0.14), rgba(40,170,150,0) 100%), linear-gradient(to bottom,#02141e 0%,#02141e 17%,#002434 29%,#013a58 40%,#01527d 51%,#0165a0 63%,#007ec8 74%,#009ace 86%,#00b6c6 100%)";

/** 용자리, 원숭이자리 */
const starName = (z: Zodiac) => `${ZODIAC_LABEL[z]}자리`;

/** 저장 20번이면 별자리 완성 (한 달을 다 채우긴 어려워서) */
const GOAL = 20;

type PastConstellation = { zodiac: Zodiac; days: GalaxyMonth["days"] };

type Mode = "view" | "saving" | "saved" | "select";

// 나의 은하계 (Figma v4): 달마다 십이지신 별자리 하나를 골라, 부적을 저장한 날마다 점을 이어 감
// 오늘의 조각(기분·기록)을 남기면 그 자리에 별이 뜸
// ?saving=1 부적 저장하고 들어옴 · ?lit=1 오늘의 조각을 막 남김 · ?records=1 기록 모아보기 열기
// ?pick=1 별자리만 고르고 돌아감 (&next=돌아갈 곳, 없으면 부적 화면)
// 기록·별자리는 서버(/api/galaxy)에서 받고, 받은 날 기록은 이 기기 상태(s.days)에 합쳐짐
function Galaxy() {
  const router = useRouter();
  const params = useSearchParams();
  const s = useAppState();
  const today = todayKey();
  const month = today.slice(0, 7);
  const days = allDays(s);

  const [galaxy, setGalaxy] = useState<GalaxyMonth | null>(null);
  const [failed, setFailed] = useState(false);
  // 이번 달 별자리를 아직 안 골랐을 때 보여 줄 지난 두 달 별자리
  const [past, setPast] = useState<Record<string, PastConstellation>>({});
  const current = galaxy?.constellation ?? undefined;
  const pastMonths = Object.keys(past).sort();

  useEffect(() => {
    fetchGalaxy()
      .then(async (g) => {
        setGalaxy(g);
        if (g.constellation) return;
        const d = parseKey(`${g.month}-01`);
        const prev = [1, 2].map((n) => todayKey(new Date(d.getFullYear(), d.getMonth() - n, 1)).slice(0, 7));
        const olds = await Promise.all(prev.map((m) => fetchGalaxy(m).catch(() => null)));
        setPast(Object.fromEntries(olds.flatMap((o) => (o?.constellation ? [[o.month, { zodiac: o.constellation, days: o.days }]] : []))));
      })
      .catch(() => setFailed(true));
  }, []);

  const [mode, setMode] = useState<Mode>(params.get("saving") ? "saving" : params.get("pick") ? "select" : "view");
  // 저장하러 왔는데 이번 달 별자리가 없으면 먼저 고르고, 고르면 저장 완료로
  const [pendingSave, setPendingSave] = useState(false);
  const [pickIdx, setPickIdx] = useState<number | null>(null);
  const [drawer, setDrawer] = useState(!!params.get("records"));
  // 흰 화면 ↔ 어두운 은하계가 툭 바뀌지 않게: 들어올 때 흰 막이 옅어지며 은하계 초점이 맞고, 나갈 때 흰 막이 짙어진 뒤 이동
  const [leaving, setLeaving] = useState(false);
  const leave = (go: () => void) => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(go, 600);
  };

  useEffect(() => {
    if (params.get("memo")) router.replace("/galaxy/memo");
  }, [params, router]);

  useEffect(() => {
    if (mode !== "saving" || !galaxy) return;
    const toSelect = () => (setPendingSave(true), setMode("select"));
    if (!current) return toSelect();
    let alive = true;
    saveDay()
      .then(() => alive && setMode("saved"))
      .catch((e) => alive && (e instanceof ConstellationRequired ? toSelect() : (setMode("view"), setFailed(true))));
    return () => {
      alive = false;
    };
  }, [mode, current, galaxy]);

  // 이번 달 진행: 부적을 저장한 날마다 점이 이어져 20번이면 완성, 조각을 남긴 만큼 큰 별(20개)이 켜짐
  const zodiac = current ?? (pickIdx !== null ? ZODIACS[pickIdx] : null);
  const shape = zodiac ? CONSTELLATIONS[zodiac] : null;
  const d = parseKey(today);
  const monthDays = Object.keys(s.days)
    .filter((k) => k.startsWith(month) && s.days[k].saved)
    .sort();
  const dotsFor = (count: number) => (shape ? Math.ceil((shape.dots.length * Math.min(count, GOAL)) / GOAL) : 0);
  // 저장 직후엔 은하계 초점이 다 맞은 뒤(.15s + 1s)에 오늘 점이 생김. 그 전엔 어제까지 점만
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 1200);
    return () => clearTimeout(t);
  }, []);
  const justSaved = mode === "saved" && revealed;
  const shown = dotsFor(mode === "saved" && !revealed ? monthDays.length - 1 : monthDays.length);
  // 켜진 별 i번째 = 이번 달 i번째로 조각을 남긴 날 → 누르면 그날 조각 (09-B)
  const memoDays = monthDays.filter((k) => s.days[k].memo);
  const memoCount = memoDays.length;
  const lit = shape ? Math.min(shape.stars.length, memoCount) : 0;
  // 오늘 생긴 점·별은 떠오르는 모션으로 (어디에 생겼는지 알아보기 쉽게)
  const freshDots: [number, number] | undefined = justSaved ? [dotsFor(monthDays.length - 1), shown] : undefined;
  const freshStar = params.get("lit") && s.days[today]?.memo ? lit - 1 : undefined;

  // 별자리 완성 (피그마 05): 계정·월마다 20번째 저장 때 한 번만. 다른 계정의 기록과 구분
  // play 마지막 점·빛 흐름 → rise 앞으로 떠오름(3.64s) → wait 화면 탭 기다림(6.28s) → guide 제자리로, 별똥별 안내
  const [done, setDone] = useState<"" | "play" | "rise" | "wait" | "guide">("");
  useEffect(() => {
    if (!justSaved || monthDays.length !== GOAL || !galaxy?.userId) return;
    const key = `galaxy-complete-${galaxy.userId}-${month}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    setDone("play");
    // 빛 흐름을 피그마(2.32s)보다 느리게 3s로 늘려 이후 연출도 0.68s씩 밀림
    const ts = [setTimeout(() => setDone("rise"), 3640), setTimeout(() => setDone("wait"), 6280)];
    return () => ts.forEach(clearTimeout);
  }, [justSaved, monthDays.length, month, galaxy?.userId]);
  const risen = done === "rise" || done === "wait";
  // 완성 후 기록 수 = 별똥별 수 (최대 11)
  const afterDone = monthDays.length - GOAL;

  // 저장 직후: 점이 생길 때 토스트로 알리고, 점·빛 고리가 끝난 뒤 아래 시트
  // 완성 연출 때는 말풍선까지 뜬 뒤(복귀 1.28s + 2.05s) 화면을 눌러야 올라옴
  const [sheet, setSheet] = useState(false);
  const [guideReady, setGuideReady] = useState(false);
  useEffect(() => {
    if (!justSaved || (done && done !== "guide")) return;
    const t = done ? setTimeout(() => setGuideReady(true), 3330) : setTimeout(() => setSheet(true), 2600);
    return () => clearTimeout(t);
  }, [justSaved, done]);

  const [choosing, setChoosing] = useState(false);
  const [chooseError, setChooseError] = useState("");
  const choose = async () => {
    if (pickIdx === null || choosing || !galaxy) return;
    setChoosing(true);
    setChooseError("");
    try {
      const res = await fetch("/api/galaxy/constellation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zodiac: ZODIACS[pickIdx] }),
      });
      const body = await res.json().catch(() => ({}));
      // 409 = 다른 기기에서 이미 고름 → 그 별자리로 이어 감
      if (!res.ok && res.status !== 409) throw new Error(body.message);
      const zodiac = (body.zodiac as Zodiac | undefined) ?? ZODIACS[pickIdx];
      setPickIdx(ZODIACS.indexOf(zodiac));
      setGalaxy({ ...galaxy, constellation: zodiac });
      afterChosen();
    } catch (e) {
      setChooseError((e as Error).message || "별자리를 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setChoosing(false);
    }
  };
  const afterChosen = () => {
    // 부적·조각 화면에서 별자리만 고르러 왔으면 돌아감 (이제 저장할 수 있어요)
    if (params.get("pick")) {
      const next = params.get("next");
      leave(() => router.replace(next?.startsWith("/") ? next : "/talisman?picked=1"));
      return;
    }
    if (pendingSave) {
      setPendingSave(false);
      setMode("saving");
    } else setMode("view");
  };

  const selecting = mode === "select";
  const subtitle =
    selecting || (!current && pastMonths.length > 0) ? "이번 달 함께 이어 갈 별자리를 골라 보세요" : current ? "기록할수록 나를 이해하는 별이 많아져요." : "";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden text-white" style={{ background: GALAXY_BG }}>
      {/* 흐릿했다가 초점이 맞으며 들어옴 (동작 줄이기면 옅어지기만) · 나갈 때는 먼저 흐려짐 */}
      <div
        className={`flex min-h-0 flex-1 flex-col ${leaving ? "animate-[fade-out_.5s_ease-in_forwards]" : "animate-[focus-in_1s_cubic-bezier(.2,.7,.2,1)_.15s_both] motion-reduce:animate-[fade-in_.6s_ease-out_both]"}`}
      >
        {current && afterDone >= 0 && <ShootingStars count={afterDone} fresh={justSaved} />}
        {/* 완성 강조: 배경 42% 어둡게 (별자리는 선명하게 위에) */}
        <div
          className={`pointer-events-none absolute inset-0 bg-black ease-out transition-opacity ${risen ? "opacity-[.42] duration-[1840ms]" : "opacity-0 duration-[1280ms]"}`}
          aria-hidden="true"
        />
        {/* 완성 강조 중 위쪽 UI는 흐리고 옅게 */}
        <div className={`relative flex shrink-0 flex-col ease-out transition-[filter,opacity] ${risen ? "opacity-25 blur-[4px] duration-[1840ms]" : "duration-[1280ms]"}`}>
        <header className="relative flex h-14 shrink-0 items-center px-4">
          <button
            type="button"
            aria-label="뒤로 가기"
            onClick={() => (mode === "select" && !pendingSave && !params.get("pick") ? setMode("view") : leave(() => router.back()))}
            className="-ml-1 flex h-9 w-9 items-center justify-center"
          >
            <ChevronLeftIcon className="h-6 w-6" />
          </button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold text-logo">나의 은하계</h1>
          {!selecting && (
            <button type="button" aria-label="기록 모아보기" onClick={() => setDrawer(true)} className="ml-auto flex h-9 w-9 items-center justify-center">
              <MenuIcon className="h-6 w-6" />
            </button>
          )}
        </header>
        {subtitle && <p className="text-center text-[13px] text-white/85">{subtitle}</p>}
        {/* 이번 달 별자리 칩: 별이 없을 때(피그마 09 ○자리 선택 시)도, 점이 이어진 뒤에도 */}
        {!failed && galaxy && current && !selecting && (
          <p className="mx-auto mt-4 rounded-[14px] px-3.5 py-1.5 text-[12px] font-bold text-[#dbeafb] shadow-[inset_1px_1px_0_rgba(255,255,255,0.45),inset_-1px_-1px_0_rgba(255,255,255,0.12)] backdrop-blur-[4px]">
            이번 달 별자리 · {starName(current)}
          </p>
        )}
        </div>

        {failed ? (
          <div className="mt-[30dvh] flex flex-col items-center px-6 text-center" role="alert">
            <p className="text-[17px] font-bold">은하계를 불러오지 못했어요</p>
            <p className="mt-1.5 text-[13px] text-white/75">인터넷 연결을 확인하고 다시 불러와 주세요.</p>
            <GlassButton className="mt-6" onClick={() => location.reload()}>
              다시 불러오기
            </GlassButton>
          </div>
        ) : !galaxy ? null : selecting ? (
          <Select idx={pickIdx} onIdx={setPickIdx} onChoose={choose} busy={choosing} error={chooseError} />
        ) : current && monthDays.length === 0 && mode === "view" ? (
          // 별자리는 골랐는데 이번 달 저장한 날이 없음 (피그마 09 은하계 · ○자리 선택 시)
          <div className="flex flex-col items-center px-6">
            <div className="relative mt-[27dvh] flex items-center justify-center">
              <span
                className="absolute h-[140px] w-[140px] rounded-full"
                style={{ background: "radial-gradient(circle, rgba(140,230,220,0.3) 0%, rgba(140,230,220,0) 70%)" }}
              />
              <Image src="/images/mascot/ring.webp" alt="" width={493} height={394} className="relative w-[100px]" />
            </div>
            <p className="mt-4 text-[14px] text-white/80">오늘의 부적을 뽑아 첫 별을 띄워 보세요</p>
          </div>
        ) : current ? (
          <>
            {/* 헤더·칩 높이와 상관없이 화면 정중앙. 헤더 버튼은 눌려야 해서 빈 자리는 터치를 통과시킴
                완성 강조 때는 피그마 E1처럼 안내 문구 아래(맨 위 점 318px)로 내려오며 1.1배 */}
            <div
              className={`pointer-events-none absolute inset-0 flex items-center justify-center ease-out transition-transform ${risen ? "translate-y-[calc(318px+min(43.2vw,174px)-50%)] scale-110 duration-[1840ms]" : "duration-[1280ms]"}`}
            >
              <div className="pointer-events-auto relative w-[88%] max-w-[360px]">
              {/* 완성 강조 · 은은한 빛 (피그마 02): 민트 12%, 흐림 64px */}
              <span className={`pointer-events-none absolute inset-0 bg-[#61e6bf] blur-[64px] transition-opacity ease-out ${risen ? "opacity-[.12] duration-[1840ms]" : "opacity-0 duration-[1280ms]"}`} />
              <Constellation
                zodiac={current}
                celebrate={done === "play" || risen}
                shown={shown}
                lit={lit}
                freshDots={freshDots}
                freshStar={freshStar}
                starLinks={memoDays.map((k) => ({ label: `${shortDate(k)}의 조각 보기`, date: shortDate(k), onClick: () => leave(() => router.push(`/galaxy/memo?date=${k}`)) }))}
                className="w-full"
              />
              {/* 별똥별 안내 (피그마 03): 별자리 맨 위 점 15px 위, 가로 66% 자리에 노란 별똥별, 그 위로 유리 말풍선
                  복귀(1.28s) 뒤 0.7s에 별똥별이 오른쪽 위에서 날아오고, 1.65s에 말풍선이 떠오름 */}
              {done === "guide" && shape && (
                <div
                  className="pointer-events-none absolute -mt-[15px]"
                  style={{ left: "66%", top: `${((Math.min(...shape.dots.map((p) => p[1])) + 6) / 112) * 100}%` }}
                  aria-live="polite"
                >
                  <Shot color="#fff29a" tail={122} className="animate-[shot-in_.75s_ease-out_1.98s_both]" />
                  <p className="absolute bottom-3 -left-[132px] w-[224px] rounded-[16px] border border-white/30 bg-white/[.04] px-4 py-3.5 text-[14px] leading-[1.5] text-[#f1fbf9] backdrop-blur-[4px] animate-[bubble-in_.4s_ease-out_2.93s_both]">
                    다음 기록부터는
                    <br />
                    별똥별이 되어 쌓여요.
                    <span className="absolute top-full left-[124px] border-x-[8px] border-t-[9px] border-x-transparent border-t-white/30" />
                  </p>
                </div>
              )}
              </div>
            </div>
          </>
        ) : pastMonths.length > 0 ? (
          <Overview
            months={pastMonths}
            constellations={past}
            thisMonth={d.getMonth() + 1}
            year={d.getFullYear()}
            onPick={() => setMode("select")}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center px-6 pb-[43px]">
            <div className="mt-[28dvh] flex flex-col items-center">
              <div className="relative flex items-center justify-center">
                <span
                  className="absolute h-[150px] w-[150px] rounded-full"
                  style={{ background: "radial-gradient(circle, rgba(140,230,220,0.35) 0%, rgba(140,230,220,0) 70%)" }}
                />
                <Image src="/images/mascot/ring.webp" alt="" width={493} height={394} className="relative w-[110px]" />
              </div>
              <p className="mt-2 text-[20px] font-bold">아직 함께하는 별자리가 없어요</p>
              <p className="mt-3 text-center text-[13px] leading-[1.6] text-white/75">
                별자리를 만들고
                <br />
                나의 은하계 여행을 시작해 볼까요?
              </p>
            </div>
            <GlassButton className="mt-auto" onClick={() => setMode("select")}>
              별자리 선택하러 가기
            </GlassButton>
          </div>
        )}
      </div>

      {(risen || done === "guide") && current && (
        <button
          type="button"
          disabled={done !== "wait"}
          onClick={() => setDone("guide")}
          className={`absolute inset-0 z-20 text-center ease-out transition-opacity ${risen ? "opacity-100 duration-[1840ms]" : "pointer-events-none opacity-0 duration-[1280ms]"}`}
        >
          <span className="absolute inset-x-6 top-[161px] block text-[13px] font-medium text-logo">스무 번의 하루가 모여</span>
          <span className="absolute inset-x-6 top-[194px] block text-[22px] leading-[1.35] font-bold text-[#f1fbf9]">{starName(current)}가 완성됐어요</span>
          <span className="absolute inset-x-6 top-[236px] block text-[14px] leading-[1.5] text-[#cbd4d2]">기록이 모여 하나의 별자리가 되었어요.</span>
          <span className="absolute inset-x-0 bottom-0 block h-[176px]" style={{ background: "linear-gradient(to bottom, rgba(0,21,29,0), rgba(0,21,29,0.4))" }} />
          <span className={`${tapHint} transition-opacity ${done === "wait" ? "opacity-100" : "opacity-0"}`}>화면을 눌러 계속</span>
        </button>
      )}
      {guideReady && !sheet && (
        // 03엔 탭 안내가 없지만 누를 줄 알 수 있게 02의 「화면을 눌러 계속」을 그대로 씀
        <button type="button" onClick={() => setSheet(true)} className="absolute inset-0 z-20 animate-[fade-in_.6s_ease-out]">
          <span className={tapHint}>화면을 눌러 계속</span>
        </button>
      )}
      {mode === "saving" && current && (
        <p className="sr-only" aria-live="polite">
          오늘의 부적을 은하계에 저장하고 있어요
        </p>
      )}

      {mode === "saved" && sheet && <div className="absolute inset-0 z-10 bg-black/40 animate-[fade-in_.3s_ease-out]" aria-hidden="true" />}
      {mode === "saved" && sheet && (
        <div className="absolute inset-x-0 bottom-0 z-10 rounded-t-[24px] border-t border-white/15 bg-[#15405c]/95 px-5 pt-7 pb-[max(28px,env(safe-area-inset-bottom))] backdrop-blur animate-[sheet-up_.3s_ease-out]">
          <p className="px-1 text-[17px] font-bold">오늘의 별자리가 생겼어요</p>
          <p className="mt-1.5 px-1 text-[13px] text-white/75">오늘의 조각을 남기면 이 자리에 별이 떠요.</p>
          <button
            type="button"
            onClick={() => leave(() => router.push("/galaxy/memo"))}
            className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] border border-white/25 bg-[#13939b] text-[19px] font-bold text-white"
          >
            오늘의 조각 남기기
          </button>
          <button
            type="button"
            onClick={() => leave(() => router.push("/home"))}
            className="mt-3 flex h-14 w-full items-center justify-center rounded-[20px] border border-white/15 bg-white/25 text-[19px] font-bold text-white"
          >
            홈으로 가기
          </button>
        </div>
      )}

      <RecordsDrawer open={drawer} onClose={() => setDrawer(false)} days={days} onNavigate={(href) => leave(() => router.push(href))} />

      {/* 화면 전환 막 (흰색): 들어올 때 옅어지고, 나갈 때 짙어짐 */}
      <div
        className={`pointer-events-none fixed inset-0 z-[60] mx-auto max-w-app bg-white ${leaving ? "animate-[fade-in_.6s_cubic-bezier(.4,0,.2,1)_forwards]" : "animate-[fade-out_.8s_cubic-bezier(.4,0,.2,1)_forwards]"}`}
        aria-hidden="true"
      />
    </main>
  );
}

// 「화면을 눌러 계속」 (피그마 E1 화면 탭 안내): 채우기 없는 알약 유리(빛 -45°), 아래에서 43px
const tapHint =
  "absolute inset-x-6 bottom-[43px] flex h-[53px] items-center justify-center rounded-full bg-[#232323]/20 text-[14px] leading-[1.5] text-[#f1fbf9]/75 shadow-[inset_1px_1px_0_rgba(255,255,255,0.45),inset_-1px_-1px_0_rgba(255,255,255,0.12)] backdrop-blur-[4px]";

function GlassButton({ children, onClick, className = "", disabled = false }: { children: React.ReactNode; onClick: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-14 w-full items-center justify-center rounded-[20px] border border-white/45 bg-white/10 text-[19px] font-bold text-white backdrop-blur disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

// 별자리 고르기: 위 미리보기(01/12, 좌우 화살표) + 아래 십이지신 그리드
function Select({
  idx,
  onIdx,
  onChoose,
  busy,
  error,
}: {
  idx: number | null;
  onIdx: (i: number) => void;
  onChoose: () => void;
  busy: boolean;
  error: string;
}) {
  const step = (dir: number) => onIdx(((idx ?? (dir > 0 ? -1 : 0)) + dir + 12) % 12);
  return (
    <div className="flex flex-1 flex-col px-5 pb-[43px]">
      <div className="relative mt-[11dvh] h-[270px]">
        <span className="absolute top-0 left-2 rounded-full border border-white/30 bg-white/5 px-3 py-1 text-[12px] font-bold tabular-nums" aria-live="polite">
          {String(idx === null ? 0 : idx + 1).padStart(2, "0")} / 12
        </span>
        <button
          type="button"
          aria-label="이전 별자리"
          onClick={() => step(-1)}
          className="absolute top-[50%] left-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="다음 별자리"
          onClick={() => step(1)}
          className="absolute top-[50%] right-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
        {idx !== null && (
          <div key={idx} className="absolute inset-x-12 top-6 bottom-0 flex items-center justify-center animate-[fade-in_.3s_ease-out]">
            <Constellation zodiac={ZODIACS[idx]} lit={0} className="h-full" />
          </div>
        )}
      </div>
      <section className="mt-auto rounded-[20px] border border-white/20 bg-white/10 px-3 pt-3 pb-3 backdrop-blur" aria-label="십이지신 별자리">
        <p className="px-1 text-[14px] font-bold">십이지신 별자리</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {ZODIACS.map((z, i) => (
            <button
              key={z}
              type="button"
              aria-pressed={idx === i}
              onClick={() => onIdx(i)}
              className={`flex h-[62px] flex-col items-center justify-center rounded-[12px] border ${idx === i ? "border-white/60 bg-white/30" : "border-white/10 bg-white/5"}`}
            >
              <Image src={`/images/zodiac/${z}.webp`} alt="" width={360} height={360} className="h-[38px] w-auto" />
              <span className="mt-0.5 text-[11px] font-bold">{ZODIAC_LABEL[z]}</span>
            </button>
          ))}
        </div>
      </section>
      {error && (
        <p role="alert" className="mt-3 text-center text-[13px] text-[#ffb4b4]">
          {error}
        </p>
      )}
      <GlassButton className="mt-4" onClick={onChoose} disabled={busy || idx === null}>
        이 별자리 선택하기
      </GlassButton>
    </div>
  );
}

// 새 달이 시작됐을 때: 지난 달 별자리들 + 이번 달 "?"
function Overview({
  months,
  constellations,
  thisMonth,
  year,
  onPick,
}: {
  months: string[];
  constellations: Record<string, PastConstellation>;
  thisMonth: number;
  year: number;
  onPick: () => void;
}) {
  const recent = months.slice(-2);
  return (
    <div className="relative flex-1 overflow-y-auto px-5 pb-10">
      <div className="mt-3 flex items-center gap-3 text-[12px] text-white/70">
        <span className="h-px flex-1 bg-white/25" />
        {year}년
        <span className="h-px flex-1 bg-white/25" />
      </div>
      {recent.map((m, i) => {
        const { zodiac, days } = constellations[m];
        const shape = CONSTELLATIONS[zodiac];
        const saved = days.filter((day) => day.saved);
        const shown = Math.ceil(shape.dots.length * Math.min(saved.length, GOAL) / GOAL);
        const lit = Math.min(shape.stars.length, saved.filter((day) => day.memo).length);
        return (
          <div key={m} className={`mt-4 flex w-[66%] flex-col items-center ${i % 2 ? "ml-auto" : ""}`}>
            <Constellation zodiac={zodiac} shown={shown} lit={lit} className="w-full" />
            <span className="mt-1 rounded-full border border-white/40 bg-white/10 px-4 py-0.5 text-[12px] font-bold">{Number(m.slice(5))}월</span>
          </div>
        );
      })}
      <div className={`mt-6 flex w-[40%] flex-col items-center ${recent.length % 2 ? "ml-auto" : ""}`}>
        <button
          type="button"
          onClick={onPick}
          aria-label={`${thisMonth}월 별자리 고르기`}
          className="flex h-[64px] w-[64px] items-center justify-center rounded-full bg-white/70 text-[28px] font-bold text-[#7fb8d8] shadow-[0_0_30px_rgba(255,255,255,0.6)]"
        >
          ?
        </button>
        <span className="mt-4 rounded-full border border-white/40 bg-white/10 px-4 py-0.5 text-[12px] font-bold">{thisMonth}월</span>
      </div>
    </div>
  );
}

export default function GalaxyPage() {
  return (
    <Suspense>
      <Galaxy />
    </Suspense>
  );
}
