"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import Logo from "@/components/Logo";
import { CheckIcon, CloseIcon, PencilIcon, SearchIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { fetchChats, shortDate, type ChatSummary } from "@/lib/records";
import { todayKey } from "@/lib/store";

// 대화 기록 (Figma v4 챗 자동 저장): 로고 + 검색 · 대화(··· 이름 바꾸기 / 대화 삭제) · 새 대화
// ?current=대화id 지금 열린 대화를 회색으로 · ?search=1 검색
// ponytail: 폴더(만들기·이동·폴더 안)는 폴더 API가 생기면 추가, 목록은 최근 100개까지
function History() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("current");

  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(!!params.get("search"));
  const [menu, setMenu] = useState<ChatSummary | null>(null);
  const [rename, setRename] = useState<{ chat: ChatSummary; title: string } | null>(null);
  const [remove, setRemove] = useState<ChatSummary | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const q = searching ? query.trim() : "";
  useEffect(() => {
    let alive = true;
    // 검색은 입력이 멈추고 0.3초 뒤에 요청
    const t = setTimeout(
      () =>
        fetchChats(q)
          .then((list) => alive && (setChats(list), setFailed(false)))
          .catch(() => alive && setFailed(true)),
      q ? 300 : 0,
    );
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const showToast = (t: string) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const saveTitle = async () => {
    const title = rename?.title.trim();
    if (!rename || !title) return;
    const r = await fetch(`/api/chats/${rename.chat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).catch(() => null);
    if (!r?.ok) return showToast((await r?.json().catch(() => null))?.message ?? "이름을 바꾸지 못했어요.");
    setChats((list) => list?.map((c) => (c.id === rename.chat.id ? { ...c, title } : c)) ?? null);
    setRename(null);
  };

  const deleteChat = async () => {
    const chat = remove!;
    setRemove(null);
    const r = await fetch(`/api/chats/${chat.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) return showToast("대화를 삭제하지 못했어요.");
    setChats((list) => list?.filter((c) => c.id !== chat.id) ?? null);
    showToast("대화를 삭제했어요.");
  };

  // updated_at은 UTC 시각이라 그대로 자르면 한국 아침엔 어제 날짜가 됨 → 내 시간대 날짜로
  const dateLabel = (c: ChatSummary) => {
    const k = todayKey(new Date(c.updated_at));
    return k === todayKey() ? "오늘" : shortDate(k);
  };

  const row = (c: ChatSummary) => (
    <li key={c.id} className={`-mx-2 flex items-center rounded-[12px] px-2 active:bg-black/[0.04] ${c.id === current ? "bg-black/[0.05]" : ""}`}>
      <Link href={`/chat/room?id=${c.id}`} className="min-w-0 flex-1 py-2.5">
        <p className="truncate text-[15px]">{c.title}</p>
        <p className="mt-0.5 text-[12px] text-ink-muted">{dateLabel(c)}</p>
      </Link>
      <button
        type="button"
        aria-label={`${c.title} 더보기`}
        onClick={() => setMenu(c)}
        className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center text-[18px] leading-none text-ink-sub"
      >
        ···
      </button>
    </li>
  );

  const list = failed ? (
    <p className="mt-16 text-center text-[14px] text-ink-sub" role="alert">
      기록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.
    </p>
  ) : !chats ? (
    <div className="mt-2 space-y-2" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl bg-black/[0.05]" />
      ))}
    </div>
  ) : searching ? (
    q && (
      <>
        <p className="mt-5 text-[12px] text-ink-sub">검색 결과 {chats.length}개</p>
        {chats.length ? <ul className="mt-1">{chats.map(row)}</ul> : <p className="mt-6 text-center text-[14px] text-ink-sub">찾는 대화가 없어요</p>}
      </>
    )
  ) : chats.length ? (
    <ul className="mt-1">{chats.map(row)}</ul>
  ) : (
    <p className="mt-10 text-center text-[14px] text-ink-sub">아직 대화가 없어요</p>
  );

  return (
    <main className="flex h-dvh flex-col">
      <Header back onBack={searching ? () => (setSearching(false), setQuery("")) : undefined} title={searching ? "대화 검색" : "대화 기록"} />
      <div className="flex-1 overflow-y-auto pb-4">
        <div className="px-5">
          {searching ? (
            <div className="flex h-12 items-center gap-2 rounded-[14px] border-[1.5px] border-primary px-4">
              <SearchIcon className="h-5 w-5 shrink-0 text-ink" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="제목이나 내용 검색"
                aria-label="대화 검색"
                className="min-w-0 flex-1 text-[15px] outline-none placeholder:text-ink-muted"
              />
              {query && (
                <button type="button" aria-label="지우기" onClick={() => setQuery("")}>
                  <CloseIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          ) : (
            <>
              {/* 기록 헤더 · 로고 + 검색 */}
              <div className="flex h-14 items-center">
                <Logo className="flex-1 text-[20px]" />
                <button
                  type="button"
                  aria-label="대화 검색"
                  onClick={() => setSearching(true)}
                  className="-mr-0.5 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[2px_4px_5px_rgba(0,0,0,0.25)]"
                >
                  <SearchIcon className="h-5 w-5 text-ink" />
                </button>
              </div>
              <h2 className="mt-4 text-[12px] text-ink-sub">대화</h2>
            </>
          )}
          {list}
        </div>
      </div>
      {!searching && (
        <div className="px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))]">
          <Button onClick={() => router.push("/chat/room")}>
            <Image src="/images/icons/chat-new.webp" alt="" width={72} height={72} className="h-6 w-6" />새 대화
          </Button>
        </div>
      )}

      <Toast show={!!toast} bottom={96} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
        {toast}
      </Toast>

      <BottomSheet open={!!menu} onClose={() => setMenu(null)}>
        {menu && (
          <>
            <div className="flex items-center">
              <h2 className="flex-1 truncate text-[17px] font-bold">{menu.title}</h2>
              <button type="button" aria-label="닫기" onClick={() => setMenu(null)}>
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            <ul className="mt-3">
              <SheetItem icon={<PencilIcon className="h-5 w-5" />} onClick={() => (setRename({ chat: menu, title: menu.title }), setMenu(null))}>
                이름 바꾸기
              </SheetItem>
              <SheetItem icon={<TrashIcon />} danger onClick={() => (setRemove(menu), setMenu(null))}>
                대화 삭제
              </SheetItem>
            </ul>
          </>
        )}
      </BottomSheet>

      <Dialog
        pill
        open={!!rename}
        title="대화 이름 바꾸기"
        cancelLabel="취소"
        confirmLabel="변경하기"
        confirmDisabled={!rename?.title.trim()}
        onCancel={() => setRename(null)}
        onConfirm={saveTitle}
      >
        {rename && (
          <input
            autoFocus
            value={rename.title}
            onChange={(e) => setRename({ ...rename, title: e.target.value.slice(0, 30) })}
            onKeyDown={(e) => e.key === "Enter" && saveTitle()}
            aria-label="대화 이름"
            className="mt-4 h-12 w-full rounded-[14px] border-[1.5px] border-primary px-4 text-[15px] outline-none"
          />
        )}
      </Dialog>

      <Dialog
        open={!!remove}
        title="이 대화를 삭제할까요?"
        message={"대화 내용이 전체 기록과 폴더에서 사라져요.\n삭제하면 되돌릴 수 없어요."}
        cancelLabel="취소"
        confirmLabel="삭제하기"
        confirmTone="danger"
        onCancel={() => setRemove(null)}
        onConfirm={deleteChat}
      />
    </main>
  );
}

function SheetItem({ icon, children, onClick, danger = false }: { icon: React.ReactNode; children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <li>
      <button type="button" onClick={onClick} className={`flex h-14 w-full items-center gap-3 text-[15px] ${danger ? "text-error" : ""}`}>
        {icon}
        {children}
      </button>
    </li>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" />
    </svg>
  );
}

export default function ChatHistoryPage() {
  return (
    <Suspense>
      <History />
    </Suspense>
  );
}
