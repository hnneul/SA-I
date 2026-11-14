"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import ChatMessages from "@/components/chat/ChatMessages";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import { CheckIcon, SendIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { callName, withSubject } from "@/lib/format";
import { findChat, upsertChat } from "@/lib/records";
import { todayKey, useAppState, type ChatMessage } from "@/lib/store";
import { askOracle, followUp, GREETING, RECOMMENDED } from "@/mocks/chat";

// F-03 AI 오라클 챗 (07-B)
// 저장을 누르지 않으면 들어올 때마다 새 대화. 저장하면 기록 모아보기 > 챗 대화에서 다시 열고 이어서 말할 수 있음
// ?q=질문 다른 화면에서 질문을 들고 들어옴 · ?continue=대화id 저장한 대화 이어서 하기
function ChatRoom() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q");
  const continueId = params.get("continue");
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const today = todayKey();

  const [chatId] = useState(() => continueId ?? `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const prev = continueId ? findChat(continueId) : undefined;
    if (prev) return [...prev.messages, { from: "bot", text: followUp(prev.title, prev.date), date: today }];
    return [{ from: "bot", text: GREETING, date: today }];
  });
  const [title, setTitle] = useState(() => (continueId ? findChat(continueId)?.title ?? "" : ""));
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveSheet, setSaveSheet] = useState(false);
  const [toast, setToast] = useState(false);
  const [leaveDialog, setLeaveDialog] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  const talkedToday = messages.some((m) => m.from === "me" && m.date === today);
  const talked = messages.some((m) => m.from === "me");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setInput("");
    setSaved(false); // 새 이야기를 하면 다시 저장할 수 있음
    if (!title) setTitle(t);
    setMessages((m) => [...m, { from: "me", text: t, date: today }]);
    setTyping(true);
    const replies = await askOracle(t);
    setTyping(false);
    setMessages((m) => [...m, ...replies.map((r) => ({ from: "bot" as const, text: r, date: today }))]);
  };

  // 다른 화면에서 질문을 들고 들어온 경우 (예: 오늘 운세 물어보기)
  useEffect(() => {
    if (q && !asked.current) {
      asked.current = true;
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const save = () => {
    upsertChat({ id: chatId, title: title || "새 대화", date: messages.find((m) => m.from === "me")?.date ?? today, messages });
    setSaved(true);
    setSaveSheet(false);
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  const onBack = () => {
    if (talkedToday && !saved) setLeaveDialog(true);
    else router.back();
  };

  return (
    <main className="flex h-dvh flex-col bg-gradient-to-b from-mint-100 via-mint-50 to-white">
      <Header
        back
        onBack={onBack}
        title={name}
        right={
          <button
            type="button"
            onClick={() => !saved && talked && setSaveSheet(true)}
            disabled={!talked}
            className={`text-[15px] font-semibold ${saved || !talked ? "text-ink-muted" : "text-ink"}`}
          >
            {saved ? "저장됨" : "저장"}
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <ChatMessages messages={messages} character={character} name={name} />
        {typing && (
          <div className="flex gap-2 pt-3 pl-10" aria-label={`${withSubject(name)} 답을 쓰고 있어요`}>
            <span className="flex gap-1 rounded-2xl border border-line/60 bg-white px-4 py-3">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted" style={{ animationDelay: `${d * 0.15}s` }} />
              ))}
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!talked && (
        <div className="px-4 pb-3">
          <p className="mb-2 text-[13px] text-ink-sub">추천 질문</p>
          <div className="space-y-2">
            {RECOMMENDED.map((r) => (
              <button key={r} type="button" onClick={() => send(r)} className="block w-full rounded-xl bg-black/[0.04] px-4 py-3 text-left text-[14px] font-medium active:bg-black/[0.08]">
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-black/5 bg-white px-4 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))]"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={talkedToday ? "이어서 이야기하기" : "하고 싶은 말을 적어 줘"}
          aria-label="메시지 입력"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line px-4 text-[15px] outline-none focus:border-primary"
        />
        <button
          type="submit"
          aria-label="보내기"
          disabled={!input.trim() || typing}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:bg-disabled"
        >
          <SendIcon className="h-5 w-5" />
        </button>
      </form>

      <Toast
        show={toast}
        bottom={80}
        icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}
        action={{ label: "은하계에서 보기", onClick: () => router.push("/galaxy?records=1") }}
      >
        대화를 저장했어요
      </Toast>

      <BottomSheet open={saveSheet} onClose={() => setSaveSheet(false)}>
        <h2 className="text-[18px] font-bold">이 대화를 저장할까요?</h2>
        <p className="mt-2 text-[13px] text-ink-sub">제목: {title}</p>
        <p className="mt-3 text-[13px] text-ink-sub">기록 모아보기의 챗 대화에서 다시 볼 수 있어요.</p>
        <Button className="mt-5" onClick={save}>
          저장하기
        </Button>
      </BottomSheet>

      <Dialog
        open={leaveDialog}
        title="이 대화를 저장할까요?"
        message={"저장하지 않으면 다음에 들어올 때\n새 대화로 시작해요"}
        cancelLabel="나가기"
        confirmLabel="저장하기"
        onCancel={() => {
          setLeaveDialog(false);
          router.back();
        }}
        onConfirm={() => {
          setLeaveDialog(false);
          save();
        }}
      />
    </main>
  );
}

export default function ChatRoomPage() {
  return (
    <Suspense>
      <ChatRoom />
    </Suspense>
  );
}
