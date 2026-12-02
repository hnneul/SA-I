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
        <div className="px-8 pt-11">
          <h1 className="text-[22px] leading-[1.35] font-bold tracking-[-0.01em]">
            {callName(name)}에게
            <br />
            마음을 털어놓아 보세요
          </h1>
          <p className="mt-[7px] text-[14px] leading-[1.5] text-ink-sub">
            사주를 정답처럼 단정하지 않고,
            <br />
            지금의 감정과 선택을 함께 정리해 드려요.
          </p>
        </div>

        {/* 왼쪽 아래 큰 캐릭터 + 위에 말풍선 */}
        {/* Figma 07-A 챗 · 처음: 말풍선 → 캐릭터 → 버튼 2개 (캐릭터 아래쪽은 버튼 뒤로) */}
        <div className="relative mt-auto h-[507px]">
          <SpeechBubble className="absolute top-0 left-[134px] w-[230px]">
            안녕! 오늘은 어떤 마음으로 왔어?
            <br />
            천천히 말해도 괜찮아
          </SpeechBubble>
          {character && (
            // 피그마는 말풍선 67px 아래 345×346 칸. 우리 이미지는 4:5에 위쪽 34%가 빈 여백이라 그만큼(98px) 올려 그림 위치를 맞춤
            <div className="absolute -top-[31px] -left-[35px]">
              <CharacterImage zodiac={character.zodiac} element={character.element} size={345} priority />
            </div>
          )}
          <div className="absolute inset-x-6 bottom-[29px] space-y-4">
            <Link
              href="/chat/room"
              className="flex h-14 items-center justify-center rounded-[20px] bg-primary text-[19px] font-bold text-white active:bg-primary-dark"
            >
              대화 시작하기
            </Link>
            <Link
              href="/chat/history"
              className="flex h-14 items-center justify-center rounded-[20px] border border-[#cbd4d2] bg-white text-[19px] font-bold text-ink active:bg-gray-50"
            >
              기록 보기
            </Link>
          </div>
        </div>
      </div>
      <TabBar active="chat" />
    </main>
  );
}
