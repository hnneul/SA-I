"use client";

import Link from "next/link";
import Button from "@/components/Button";
import { useEffect, useState, type ReactNode } from "react";
import { ChatIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, ScrollIcon } from "@/components/icons";
import { fetchChats, parseKey, shortDate, type ChatSummary } from "@/lib/records";
import { todayKey, type DayRecord } from "@/lib/store";
import { callName } from "@/lib/format";

type Props = {
  open: boolean;
  onClose: () => void;
  days: Record<string, DayRecord>;
  characterName: string;
};

/** 월별로 묶기 ("11월" → 항목들) */
function byMonth<T>(items: T[], keyOf: (t: T) => string) {
  const out: { month: string; items: T[] }[] = [];
  for (const it of items) {
    const m = `${parseKey(keyOf(it)).getMonth() + 1}월`;
    const last = out[out.length - 1];
    if (last?.month === m) last.items.push(it);
    else out.push({ month: m, items: [it] });
  }
  return out;
}

// 기록 모아보기: 은하계 오른쪽에서 열리는 목록 (부적 / 챗 대화)
export default function RecordsDrawer({ open, onClose, days, characterName }: Props) {
  const [openTalisman, setOpenTalisman] = useState(false);
  const [openChat, setOpenChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [chats, setChats] = useState<ChatSummary[]>([]);

  useEffect(() => {
    if (!open) return;
    // 대화 목록을 불러오는 동안 회색 칸, 실패하면 다시 불러오기 화면 (부적 기록은 은하계 화면이 이미 받아 둠)
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetchChats()
      .then((list) => alive && setChats(list))
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open, retry]);

  if (!open) return null;
  const talismanKeys = Object.keys(days).filter((k) => days[k].saved).sort().reverse();

  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-app">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/50 animate-[fade-in_.2s_ease-out]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="기록 모아보기"
        className="absolute inset-y-0 right-0 flex w-[85%] flex-col overflow-y-auto bg-[#262727] px-5 pt-5 pb-10 text-white animate-[fade-in_.2s_ease-out]"
      >
        <div className="flex items-start">
          <div className="flex-1">
            <h2 className="text-[18px] font-bold text-logo">기록 모아보기</h2>
            <p className="mt-0.5 text-[12px] text-white/80">메모를 남기면 별이 밝게 빛나요</p>
          </div>
          <button type="button" onClick={onClose} aria-label="닫기" className="-mr-1 p-1">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        {loading ? (
          <div className="mt-6 space-y-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-11 animate-pulse rounded-[10px] bg-white/10" />
            ))}
          </div>
        ) : failed ? (
          <div className="mt-8" role="alert">
            <p className="text-[16px] font-bold">기록을 불러오지 못했어요</p>
            <p className="mt-1.5 text-[13px] text-white/75">잠시 후 다시 불러와 주세요.</p>
            <Button className="mt-4" onClick={() => setRetry((n) => n + 1)}>
              다시 불러오기
            </Button>
          </div>
        ) : (
          <>
            <Section icon={<ScrollIcon className="h-5 w-5" />} title="부적" count={talismanKeys.length} open={openTalisman} onToggle={() => setOpenTalisman((v) => !v)}>
              {talismanKeys.length === 0 ? (
                <Empty text="아직 뽑은 부적이 없어요" link={{ href: "/talisman", label: "오늘의 부적 뽑기 →" }} />
              ) : (
                byMonth(talismanKeys, (k) => k).map((g) => (
                  <div key={g.month}>
                    <p className="mt-4 text-[12px] text-white/60">{g.month}</p>
                    {g.items.map((k) => (
                      <Link key={k} href={`/galaxy/day?date=${k}`} className="block py-2.5">
                        <p className="text-[14px] font-bold">{shortDate(k)}</p>
                        <p className="mt-0.5 truncate text-[12px] text-white/70">{days[k].memo?.text ?? "메모 전"}</p>
                      </Link>
                    ))}
                  </div>
                ))
              )}
            </Section>

            <Section icon={<ChatIcon className="h-5 w-5" />} title="챗 대화" count={chats.length} open={openChat} onToggle={() => setOpenChat((v) => !v)}>
              {chats.length === 0 ? (
                <Empty text="아직 나눈 대화가 없어요" link={{ href: "/chat/room", label: `${callName(characterName)}와 이야기하기 →` }} />
              ) : (
                byMonth(chats, (c) => todayKey(new Date(c.updated_at))).map((g) => (
                  <div key={g.month}>
                    <p className="mt-4 text-[12px] text-white/60">{g.month}</p>
                    {g.items.map((c) => (
                      <Link key={c.id} href={`/chat/room?id=${c.id}`} className="block py-2.5">
                        <p className="truncate text-[14px] font-bold">{c.title}</p>
                        <p className="mt-0.5 text-[12px] text-white/70">
                          {shortDate(todayKey(new Date(c.updated_at)))}
                        </p>
                      </Link>
                    ))}
                  </div>
                ))
              )}
            </Section>
          </>
        )}
      </aside>
    </div>
  );
}

function Section({ icon, title, count, open, onToggle, children }: { icon: ReactNode; title: string; count: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section className="mt-6">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 py-1">
        {icon}
        <span className="text-[15px] font-bold">{title}</span>
        <span className="text-[12px] text-white/60">{count}</span>
        {open ? <ChevronDownIcon className="ml-auto h-5 w-5 text-white/70" /> : <ChevronRightIcon className="ml-auto h-5 w-5 text-white/70" />}
      </button>
      {open && <div className="pl-7">{children}</div>}
    </section>
  );
}

function Empty({ text, link }: { text: string; link: { href: string; label: string } }) {
  return (
    <div className="py-3">
      <p className="text-[13px] text-white/80">{text}</p>
      <Link href={link.href} className="mt-3 inline-block text-[13px] font-bold text-logo">
        {link.label}
      </Link>
    </div>
  );
}
