"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Header from "@/components/Header";
import DateWave from "@/components/home/DateWave";
import HomeRoom from "@/components/home/HomeRoom";
import TalismanCard from "@/components/home/TalismanCard";
import SpeechBubble from "@/components/SpeechBubble";
import TabBar from "@/components/TabBar";
import Toast from "@/components/Toast";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { callName } from "@/lib/format";
import { todayStar } from "@/lib/records";
import { setState, todayKey, useAppState } from "@/lib/store";


// F-10 오늘 홈 (06)
export default function HomePage() {
  const s = useAppState();
  const { character, talismanDate, saju } = s;
  const [toast, setToast] = useState(false);
  const key = todayKey();
  const drawn = talismanDate === key;
  const star = todayStar(s);
  const charName = character ? callName(character.name) : "몽이";
  // 부적을 처음 은하계에 저장한 뒤 한 번만 묻기
  const askPersonalize = star !== "none" && star !== "unsaved" && !s.personalizeAsked;

  // 지난 날에 부적을 뽑았고 오늘은 아직이면, 하루에 한 번 "새로운 날이에요" 알림
  useEffect(() => {
    if (!talismanDate || talismanDate === key) return;
    try {
      if (sessionStorage.getItem("sai-new-day") === key) return;
      sessionStorage.setItem("sai-new-day", key);
    } catch {
      // 무시
    }
    setToast(true);
    const t = setTimeout(() => setToast(false), 2800);
    return () => clearTimeout(t);
  }, [talismanDate, key]);

  return (
    <main className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex-1 px-5 pb-6">
        {/* 캐릭터 방: 오행에 맞는 방 배경·탈것·떠다니는 에셋 + 캐릭터 (354×353 기준 좌표) */}
        {character ? (
          <HomeRoom zodiac={character.zodiac} element={character.element}>
            <SpeechBubble className="absolute top-[55px] left-10 w-[230px] animate-[pop-in_.3s_ease-out]">
              안녕! 오늘은 어떤 마음으로 왔어?
              <br />
              천천히 말해도 괜찮아
              <Link href="/chat/room" className="mt-1 flex items-center gap-0.5 font-semibold text-primary">
                대화하러 가기 <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </SpeechBubble>
          </HomeRoom>
        ) : (
          <section className="relative h-[343px] overflow-hidden rounded-3xl bg-mint-100">
            <Image src="/images/backgrounds/home-room.webp" alt="" fill priority className="object-cover object-[center_30%]" />
            {/* 사주 입력 전 (06-H) / 사주는 있는데 캐릭터를 아직 안 만든 경우 */}
            <SpeechBubble className="absolute top-[70px] left-1/2 w-[230px] -translate-x-1/2">
              아직 캐릭터가 없어요.
              {!saju && <span className="block">사주를 알려 주면 만날 수 있어요</span>}
              <Link href={saju ? "/summon" : "/saju"} className="mt-0.5 flex items-center gap-0.5 font-semibold whitespace-nowrap text-primary">
                {saju ? "우리 함께 만들러 가볼까요?" : "사주 입력하기"} <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </SpeechBubble>
            {saju && <Image src="/images/mascot/orb-star.webp" alt="" width={60} height={60} className="absolute top-[175px] left-1/2 w-14 -translate-x-1/2" />}
          </section>
        )}

        <div className="mt-2.5">
          <DateWave />
        </div>

        <div className="mt-12">
          <TalismanCard state={!saju ? "none" : drawn ? "drawn" : "ready"} characterName={charName} talisman={s.days[key]?.talisman} />
        </div>

        <h2 className="mt-11 mb-4 px-1 text-[18px] font-bold">무엇을 해볼까요?</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/saju-map" className="flex flex-col items-center h-[109px] justify-center rounded-2xl border border-line/80 bg-white active:bg-gray-100">
            <Image src="/images/icons/saju-map.webp" alt="" width={56} height={56} className="w-[50px]" />
            <span className="mt-2 text-[14px] font-semibold">사주 맵</span>
          </Link>
          <Link href="/galaxy" className="flex h-[109px] flex-col items-center justify-center rounded-2xl border border-line/80 bg-white active:bg-gray-100">
            <Image src="/images/icons/galaxy.webp" alt="" width={56} height={56} className="w-[50px]" />
            <span className="mt-2 text-[14px] font-semibold">나의 은하계</span>
            {star === "faint" && <span className="mt-1 text-[11px] font-semibold text-primary-dark">오늘의 별이 희미해요</span>}
          </Link>
        </div>
      </div>
      <TabBar active="home" />
      <Toast show={toast} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
        새로운 날이에요. 오늘의 부적을 뽑아 보세요
      </Toast>

      <BottomSheet open={askPersonalize} onClose={() => setState({ personalizeAsked: true })}>
        <h2 className="text-[18px] font-bold">최근 기록도 함께 볼까요?</h2>
        <p className="mt-2 text-[13px] leading-[1.6] text-ink-sub">메모와 저장한 대화의 주제를 보고 부적과 {charName}의 말을 더 맞춰 드려요.</p>
        <p className="mt-2 text-[13px] leading-[1.6] text-ink-sub">원문은 보여 주지 않고, 설정에서 언제든 끌 수 있어요.</p>
        <Button className="mt-5" onClick={() => setState((p) => ({ personalizeAsked: true, notifications: { ...p.notifications, personalize: true } }))}>
          좋아요
        </Button>
        <Button variant="outline" className="mt-2.5" onClick={() => setState({ personalizeAsked: true })}>
          지금은 괜찮아요
        </Button>
      </BottomSheet>
    </main>
  );
}

