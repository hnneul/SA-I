"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ChatMessages from "@/components/chat/ChatMessages";
import Header from "@/components/Header";
import { callName } from "@/lib/format";
import { findChat } from "@/lib/records";
import { useAppState } from "@/lib/store";

// 저장한 대화 보기 (기록 모아보기 > 챗 대화) - 아래에서 이어서 이야기할 수 있음
function SavedChat() {
  const id = useSearchParams().get("id") ?? "";
  const s = useAppState();
  const chat = findChat(id, s);
  const name = callName(s.character?.name ?? "몽이");

  if (!chat) {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="저장한 대화" />
        <p className="mt-20 text-center text-[14px] text-ink-sub">대화를 찾지 못했어요.</p>
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col bg-gradient-to-b from-mint-100 via-mint-50 to-white">
      <Header back title={chat.title} />
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <ChatMessages messages={chat.messages} character={s.character} name={name} dividerTone="mint" />
      </div>
      <div className="border-t border-black/5 bg-white px-4 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))]">
        <Link href={`/chat/room?continue=${chat.id}`} className="flex h-11 items-center rounded-xl border border-line px-4 text-[15px] text-ink-muted">
          이어서 이야기하기
        </Link>
      </div>
    </main>
  );
}

export default function SavedChatPage() {
  return (
    <Suspense>
      <SavedChat />
    </Suspense>
  );
}
