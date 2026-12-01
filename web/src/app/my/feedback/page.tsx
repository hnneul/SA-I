"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Header from "@/components/Header";
import Toast from "@/components/Toast";
import { useAppState } from "@/lib/store";

const TYPES = ["불편해요", "제안해요", "좋았어요"];

/** "sample@gmail.com" → "sa***@gmail.com" */
function maskEmail(email: string) {
  const [id, domain] = email.split("@");
  if (!domain) return email;
  return `${id.slice(0, 2)}***@${domain}`;
}

// F-18 의견 보내기 (15-F)
export default function FeedbackPage() {
  const router = useRouter();
  const { user } = useAppState();
  const [type, setType] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [reply, setReply] = useState(true);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    setSending(true);
    setError("");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, content: text, wantsReply: Boolean(user?.email) && reply }),
    }).catch(() => null);
    setSending(false);
    if (!res?.ok) {
      setError("의견을 보내지 못했어요. 다시 시도해 주세요.");
      return;
    }
    setSent(true);
    setTimeout(() => router.back(), 1500);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="의견 보내기" />
      <div className="flex flex-1 flex-col px-6 pt-3 pb-8">
        <h1 className="px-2 text-[22px] leading-[1.35] font-bold">
          SA:I에 바라는 점을
          <br />
          들려주세요
        </h1>
        <p className="mt-2 px-2 text-sm text-ink-sub">불편한 점도, 좋았던 점도 모두 꼼꼼히 읽어요</p>

        <p className="mt-6 mb-2 px-2 text-sm font-medium text-ink-sub">어떤 의견인가요?</p>
        <div className="flex gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`h-11 flex-1 rounded-full ${type === t ? "bg-primary text-base font-bold text-white" : "border border-line text-sm font-medium text-ink-sub"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <p className="mt-6 mb-2 px-2 text-sm font-medium text-ink-sub">내용</p>
        <div className={`flex h-[180px] flex-col gap-2 rounded-[20px] p-3 ${text ? "border-[1.5px] border-primary" : "border border-line"}`}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 1000))}
            placeholder="자유롭게 적어 주세요"
            aria-label="의견 내용"
            className="w-full flex-1 resize-none text-base leading-[1.5] outline-none placeholder:text-ink-muted"
          />
          <p className="text-right text-[13px] font-medium text-ink-sub">{text.length}/1000</p>
        </div>

        {user?.email && (
          <div className="mt-6">
            <Checkbox lg checked={reply} onChange={setReply}>
              답변을 이메일로 받을게요
            </Checkbox>
            {reply && <p className="pr-2 pl-10 text-[13px] font-medium text-ink-sub">{maskEmail(user.email)}으로 보내 드려요</p>}
          </div>
        )}

        <div className="mt-auto pt-8">
          {error && <p className="mb-3 text-center text-[13px] text-error">{error}</p>}
          <Button disabled={!type || !text.trim() || sent || sending} onClick={send}>
            보내기
          </Button>
        </div>
      </div>
      <Toast show={sent}>소중한 의견 고마워요!</Toast>
    </main>
  );
}
