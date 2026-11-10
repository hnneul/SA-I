"use client";

import Link from "next/link";
import CharacterImage from "@/components/CharacterImage";
import SpeechBubble from "@/components/SpeechBubble";
import TabBar from "@/components/TabBar";
import { callName } from "@/lib/format";
import { useAppState } from "@/lib/store";

// F-03 대화 탭 첫 화면 (07-A)
export default function ChatTabPage() {
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="px-6 pt-16">
          <h1 className="text-[22px] leading-[1.4] font-bold">
            {callName(name)}에게
            <br />
            마음을 털어놓아 보세요
          </h1>
          <p className="mt-2 text-[13px] leading-[1.55] text-ink-sub">
            사주를 정답처럼 단정하지 않고,
            <br />
            지금의 감정과 선택을 함께 정리해 드려요.
          </p>
        </div>

        {/* 왼쪽 아래 큰 캐릭터 + 위에 말풍선 */}
        <div className="relative mt-auto h-[496px]">
          <SpeechBubble className="absolute top-0 left-[100px] w-[226px]">
            안녕! 오늘은 어떤 마음으로 왔어?
            <br />
            천천히 말해도 괜찮아
          </SpeechBubble>
          {character && (
            <div className="absolute bottom-[36px] -left-[45px]">
              <CharacterImage zodiac={character.zodiac} element={character.element} size={362} priority />
            </div>
          )}
          <div className="absolute inset-x-5 bottom-4">
            <Link
              href="/chat/room"
              className="flex h-[52px] items-center justify-center rounded-xl bg-primary text-base font-semibold text-white active:bg-primary-dark"
            >
              대화 시작하기
            </Link>
          </div>
        </div>
      </div>
      <TabBar active="chat" />
    </main>
  );
}
