"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import ChatMessages from "@/components/chat/ChatMessages";
import Header from "@/components/Header";
import { MenuIcon, SendIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { callName, withSubject } from "@/lib/format";
import { todayKey, useAppState, type ChatMessage } from "@/lib/store";
import { GREETING, RECOMMENDED } from "@/mocks/chat";

// F-03 챗 대화방 (07-B). 첫 메시지를 보내는 순간 서버에 대화가 생기고 자동 저장됨 (저장 버튼 없음)
// ?id=대화id 이어서 이야기하기 · ?q=질문 다른 화면에서 질문을 들고 들어옴
type Row = { sender: "bot" | "me"; content: string; crisis: ChatMessage["crisis"]; created_at: string };
const toMessage = (r: Row): ChatMessage => ({
  from: r.sender,
  text: r.content,
  date: todayKey(new Date(r.created_at)),
  crisis: r.crisis,
});

function ChatRoom() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q");
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");

  const [id, setId] = useState(params.get("id"));
  const [title, setTitle] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    params.get("id") ? [] : [{ from: "bot", text: GREETING, date: todayKey() }],
  );
  const [loading, setLoading] = useState(!!params.get("id"));
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  const talked = messages.some((m) => m.from === "me");

  // 이어서 이야기하기: 지난 대화 불러오기
  useEffect(() => {
    const first = params.get("id");
    if (!first) return;
    fetch(`/api/chats/${first}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).message);
        const chat = await r.json();
        setTitle(chat.title);
        setMessages(chat.messages.map(toMessage));
      })
      .catch((e) => setError(e.message || "대화를 불러오지 못했어요."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 3000);
    return () => clearTimeout(t);
  }, [error]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || typing || loading) return;
    setInput("");
    setMessages((m) => [...m, { from: "me", text: t, date: todayKey() }]);
    setTyping(true);
    try {
      const r = await fetch("/api/chats/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, content: t }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.message);
      const rows: Row[] = body.messages;
      // 서버 기록으로 교체: 새 대화면 첫 인사부터, 이어서면 내 메시지부터 돌아옴
      setMessages((m) => (id ? [...m.slice(0, -1), ...rows.map(toMessage)] : rows.map(toMessage)));
      if (!id) {
        setId(body.session.id);
        setTitle(body.session.title);
        router.replace(`/chat/room?id=${body.session.id}`); // 새로고침해도 같은 대화
      }
    } catch (e) {
      // 서버가 이번 메시지를 되돌렸으니 화면에서도 빼고 입력창에 돌려놓음
      setMessages((m) => m.slice(0, -1));
      setInput(t);
      setError((e as Error).message || "답을 받지 못했어요. 다시 보내 주세요.");
    } finally {
      setTyping(false);
    }
  };

  // 다른 화면에서 질문을 들고 들어온 경우 (예: 사주 맵에서 더 물어보기)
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
        title={title ? roomTitle(title) : name}
        right={
          <Link href={id ? `/chat/history?current=${id}` : "/chat/history"} aria-label="대화 기록" className="p-1">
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
        <div ref={endRef} />
      </div>

      {!talked && !id && (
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
          maxLength={500}
          placeholder={talked ? "이어서 이야기하기" : "하고 싶은 말을 적어 줘"}
          aria-label="메시지 입력"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line px-4 text-[15px] outline-none focus:border-primary"
        />
        <button
          type="submit"
          aria-label="보내기"
          disabled={!input.trim() || typing || loading}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:bg-disabled"
        >
          <SendIcon className="h-5 w-5" />
        </button>
      </form>

      <Toast show={!!error} bottom={80}>
        {error}
      </Toast>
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
