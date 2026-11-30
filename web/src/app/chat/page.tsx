"use client";

import Image from "next/image";
import Link from "next/link";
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
          <p className="mt-2 text-[14px] leading-[1.5] text-ink-sub">
            사주를 정답처럼 단정하지 않고,
            <br />
            지금의 감정과 선택을 함께 정리해 드려요.
          </p>
        </div>

        {/* 바위 위 캐릭터 (아래 탭 바에 붙음) + 위에 겹친 버튼 */}
        <div className="relative mt-auto h-[501px]">
          <Image src="/images/mascot/on-rock.webp" alt="" width={393} height={490} priority className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-x-6 bottom-[32px] space-y-2">
            <Link href="/chat/room" className="flex h-14 items-center justify-center rounded-xl bg-ink text-[19px] font-bold text-white active:bg-black">
              새 대화 시작하기
            </Link>
            <Link href="/chat/history" className="flex h-12 items-center justify-center rounded-xl bg-white/90 text-[16px] font-semibold active:bg-white">
              기록 보기
            </Link>
          </div>
        </div>
      </div>
      <TabBar active="chat" />
    </main>
  );
}
