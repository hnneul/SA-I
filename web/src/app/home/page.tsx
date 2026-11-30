"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Header from "@/components/Header";
import DateWave from "@/components/home/DateWave";
import HomeRoom from "@/components/home/HomeRoom";
import TalismanCard from "@/components/home/TalismanCard";
import SpeechBubble from "@/components/SpeechBubble";
import TabBar from "@/components/TabBar";
import { ArrowRightIcon } from "@/components/icons";
import { todayKey, useAppState } from "@/lib/store";

// F-10 오늘 홈 (06)
export default function HomePage() {
  const router = useRouter();
  const s = useAppState();
  const { character, talismanDate, saju } = s;
  const key = todayKey();
  // 뽑기만 하고 저장 안 했으면 '뽑기 전' 카드 (피그마 06-D 메모)
  const drawn = talismanDate === key && !!s.days[key]?.saved;

  // 사주는 있는데 캐릭터가 없으면 소환 화면으로 (F-02: 홈을 거치지 않음)
  useEffect(() => {
    if (saju && !character) router.replace("/summon");
  }, [saju, character, router]);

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
            {/* 사주 입력 전 (06-H) */}
            <SpeechBubble className="absolute top-[70px] left-1/2 w-[230px] -translate-x-1/2">
              아직 캐릭터가 없어요.
              <span className="block">사주를 알려 주면 만날 수 있어요</span>
              <Link href="/saju" className="mt-0.5 flex items-center gap-0.5 font-semibold whitespace-nowrap text-primary">
                사주 입력하기 <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </SpeechBubble>
          </section>
        )}

        <div className="mt-2.5">
          <DateWave />
        </div>

        <div className="mt-12">
          <TalismanCard state={!saju ? "none" : drawn ? "drawn" : "ready"} talisman={s.days[key]?.talisman} memo={s.days[key]?.memo?.text} />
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
          </Link>
        </div>
      </div>
      <TabBar active="home" />
    </main>
  );
}
