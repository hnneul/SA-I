"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ChatMessages from "@/components/chat/ChatMessages";
import Header from "@/components/Header";
import { MenuIcon, SendIcon } from "@/components/icons";
import { callName, withSubject } from "@/lib/format";
import { findChat, upsertChat } from "@/lib/records";
import { todayKey, useAppState, type ChatMessage } from "@/lib/store";
import { askOracle, followUp, GREETING, isCrisis, RECOMMENDED } from "@/mocks/chat";

// F-03 AI 오라클 챗 (07-B, Figma v4 자동 저장)
// 첫 메시지를 보내면 대화가 생기고, 같은 대화에 자동으로 이어 저장 (입력 없이 나가면 빈 대화를 만들지 않음)
// 오른쪽 위 ≡ → 대화 기록
// ?q=질문 다른 화면에서 질문을 들고 들어옴 · ?continue=대화id 지난 대화 이어서 하기
function ChatRoom() {
  const params = useSearchParams();
  const q = params.get("q");
  const continueId = params.get("continue");
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const today = todayKey();

  const [chatId] = useState(() => continueId ?? `chat-${Date.now()}`);
  const [prev] = useState(() => (continueId ? findChat(continueId) : undefined));
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (prev) return [...prev.messages, { from: "bot", text: followUp(prev.title, prev.date), date: today }];
    return [{ from: "bot", text: GREETING, date: today }];
  });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  const talkedToday = messages.some((m) => m.from === "me" && m.date === today);
  const talked = messages.some((m) => m.from === "me");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // 자동 저장: 내가 한 마디라도 했으면 저장 (제목 = 첫 질문, 폴더·이름은 그대로)
  const persist = (list: ChatMessage[]) => {
    const first = list.find((m) => m.from === "me");
    if (!first) return;
    const cur = findChat(chatId);
    upsertChat({
      id: chatId,
      title: cur?.title ?? prev?.title ?? first.text,
      folder: cur?.folder ?? prev?.folder,
      date: cur?.date ?? prev?.date ?? first.date,
      messages: list,
      updatedAt: new Date().toISOString(),
    });
  };

  // 답장 말풍선들 · 위험한 말이었으면 마지막 답장 아래에 상담 연결 카드
  const toBot = (replies: string[], asked: string): ChatMessage[] =>
    replies.map((r, i) => ({ from: "bot", text: r, date: today, ...(i === replies.length - 1 && isCrisis(asked) ? { crisis: true } : {}) }));

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setInput("");
    setFailed(null);
    const withMe = [...messages, { from: "me" as const, text: t, date: today }];
    setMessages(withMe);
    persist(withMe);
    setTyping(true);
    try {
      const replies = await askOracle(t);
      const next = [...withMe, ...toBot(replies, t)];
      setMessages(next);
      persist(next);
    } catch {
      // 실패하면 질문은 남겨 두고 다시 시도할 수 있게
      setFailed(t);
    } finally {
      setTyping(false);
    }
  };

  const retry = async () => {
    if (!failed) return;
    const t = failed;
    setFailed(null);
    setTyping(true);
    try {
      const replies = await askOracle(t);
      setMessages((m) => {
        const next = [...m, ...toBot(replies, t)];
        persist(next);
        return next;
      });
    } catch {
      setFailed(t);
    } finally {
      setTyping(false);
    }
  };

  // 다른 화면에서 질문을 들고 들어온 경우 (예: 오늘 운세 물어보기)
  useEffect(() => {
    if (q && !asked.current) {
      asked.current = true;
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <main className="flex h-dvh flex-col bg-gradient-to-b from-mint-100 via-mint-50 to-white">
      <Header
        back
        title={talked ? roomTitle(findChat(chatId)?.title ?? messages.find((m) => m.from === "me")?.text ?? name) : name}
        right={
          <Link href="/chat/history" aria-label="대화 기록" className="-mr-1 flex h-9 w-9 items-center justify-center">
            <MenuIcon className="h-6 w-6" />
          </Link>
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
        {failed && (
          <div className="flex justify-end pt-2" role="alert">
            <button type="button" onClick={retry} className="text-[12px] font-bold text-error">
              답을 받지 못했어요 · 다시 보내기
            </button>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!talked && (
        <div className="px-4 pb-3">
          <p className="mb-2 text-[13px] text-ink-sub">추천 질문</p>
          <div className="space-y-2">
            {RECOMMENDED.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => send(r)}
                className="block w-full rounded-xl bg-black/[0.04] px-4 py-3 text-left text-[14px] font-medium active:bg-black/[0.08]"
              >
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
    </main>
  );
}

// 대화방 이름: 처음엔 캐릭터 이름, 말을 보내면 그 말의 앞 8자 (띄어쓰기 빼고 셈, 더 있으면 …)
function roomTitle(text: string) {
  let count = 0;
  let cut = 0;
  for (const ch of text) {
    cut += ch.length;
    if (/\S/.test(ch) && ++count === 8) break;
  }
  const head = text.slice(0, cut).trim();
  const rest = text.slice(cut).replace(/[\s?？!.~…]+/g, "");
  return rest ? `${head}…` : head;
}

export default function ChatRoomPage() {
  return (
    <Suspense>
      <ChatRoom />
    </Suspense>
  );
}
