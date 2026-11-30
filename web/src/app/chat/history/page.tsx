"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import { CloseIcon, MoreIcon, SearchIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { fetchChats, shortDate, type ChatSummary } from "@/lib/records";
import { todayKey } from "@/lib/store";

// 07-B 대화 기록: 목록 · 제목/내용 검색 · 이름 바꾸기 · 삭제. ?current=대화id 지금 열린 대화를 회색으로 표시
// ponytail: 폴더(섹션·폴더로 이동)는 폴더 API가 생기면 추가, 목록은 최근 100개까지
function ChatHistory() {
  const current = useSearchParams().get("current");
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<ChatSummary | null>(null);
  const [renaming, setRenaming] = useState<ChatSummary | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [deleting, setDeleting] = useState<ChatSummary | null>(null);
  const [toast, setToast] = useState("");

  const query = searching ? q.trim() : "";
  useEffect(() => {
    let alive = true;
    // 검색은 입력이 멈추고 0.3초 뒤에 요청
    const t = setTimeout(
      () =>
        fetchChats(query)
          .then((list) => alive && (setChats(list), setFailed(false)))
          .catch(() => alive && setFailed(true)),
      query ? 300 : 0,
    );
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [query]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const rename = async () => {
    const chat = renaming!;
    const title = newTitle.trim();
    if (!title) return;
    const r = await fetch(`/api/chats/${chat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).catch(() => null);
    if (!r?.ok) return setToast((await r?.json().catch(() => null))?.message ?? "이름을 바꾸지 못했어요.");
    setChats((list) => list?.map((c) => (c.id === chat.id ? { ...c, title } : c)) ?? null);
    setRenaming(null);
  };

  const remove = async () => {
    const chat = deleting!;
    setDeleting(null);
    const r = await fetch(`/api/chats/${chat.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) return setToast("대화를 삭제하지 못했어요.");
    setChats((list) => list?.filter((c) => c.id !== chat.id) ?? null);
    setToast("대화를 삭제했어요.");
  };

  return (
    <main className="flex h-dvh flex-col">
      {searching ? (
        <div className="flex h-14 shrink-0 items-center gap-2 px-4">
          <div className="flex h-10 flex-1 items-center gap-2 rounded-xl bg-black/[0.05] px-3">
            <SearchIcon className="h-5 w-5 shrink-0 text-ink-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="제목이나 내용 검색"
              aria-label="대화 검색"
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
            />
            {q && (
              <button type="button" aria-label="검색어 지우기" onClick={() => setQ("")}>
                <CloseIcon className="h-4 w-4 text-ink-muted" />
              </button>
            )}
          </div>
          <button type="button" onClick={() => (setSearching(false), setQ(""))} className="text-[15px] font-medium">
            취소
          </button>
        </div>
      ) : (
        <Header
          back
          title="대화 기록"
          right={
            <button type="button" aria-label="검색" onClick={() => setSearching(true)} className="p-1">
              <SearchIcon className="h-6 w-6" />
            </button>
          }
        />
      )}

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {failed ? (
          <p className="mt-20 text-center text-[14px] text-ink-sub" role="alert">
            기록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.
          </p>
        ) : !chats ? (
          <div className="mt-2 space-y-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-black/[0.05]" />
            ))}
          </div>
        ) : (
          <>
            <p className="mt-2 mb-1 px-2 text-[13px] text-ink-sub">{query ? `검색 결과 ${chats.length}개` : "대화"}</p>
            {chats.length === 0 ? (
              <p className="mt-16 text-center text-[14px] text-ink-sub">{query ? "찾는 대화가 없어요." : "아직 나눈 대화가 없어요."}</p>
            ) : (
              <ul>
                {chats.map((c) => (
                  <li key={c.id} className={`flex items-center rounded-xl ${c.id === current ? "bg-black/[0.05]" : ""}`}>
                    <Link href={`/chat/room?id=${c.id}`} className="min-w-0 flex-1 px-3 py-3">
                      <p className="truncate text-[15px] font-semibold">{c.title}</p>
                      <p className="mt-0.5 text-[12px] text-ink-sub">{shortDate(todayKey(new Date(c.updated_at)))}</p>
                    </Link>
                    <button type="button" aria-label={`${c.title} 더보기`} onClick={() => setMenu(c)} className="p-3 text-ink-sub">
                      <MoreIcon className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))]">
        <Link href="/chat/room" className="flex h-13 items-center justify-center rounded-xl bg-ink py-3.5 text-[16px] font-bold text-white">
          새 대화
        </Link>
      </div>

      <BottomSheet open={!!menu} onClose={() => setMenu(null)}>
        <p className="truncate px-1 pb-2 text-[16px] font-bold">{menu?.title}</p>
        <button
          type="button"
          onClick={() => (setNewTitle(menu!.title), setRenaming(menu), setMenu(null))}
          className="block w-full px-1 py-3.5 text-left text-[15px]"
        >
          이름 바꾸기
        </button>
        <button type="button" onClick={() => (setDeleting(menu), setMenu(null))} className="block w-full px-1 py-3.5 text-left text-[15px] text-error">
          대화 삭제
        </button>
      </BottomSheet>

      <Dialog
        open={!!renaming}
        title="대화 이름 바꾸기"
        cancelLabel="취소"
        confirmLabel="변경하기"
        onCancel={() => setRenaming(null)}
        onConfirm={rename}
      >
        <input
          autoFocus
          onFocus={(e) => e.target.select()}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && rename()}
          maxLength={30}
          aria-label="새 대화 이름"
          className="mt-4 h-11 w-full rounded-xl border border-line px-3 text-[15px] outline-none focus:border-primary"
        />
      </Dialog>

      <Dialog
        open={!!deleting}
        title="이 대화를 삭제할까요?"
        message={"삭제하면 모든 기록과 폴더에서 사라지고\n되돌릴 수 없어요."}
        cancelLabel="취소"
        confirmLabel="삭제하기"
        confirmTone="danger"
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />

      <Toast show={!!toast} bottom={90}>
        {toast}
      </Toast>
    </main>
  );
}

export default function ChatHistoryPage() {
  return (
    <Suspense>
      <ChatHistory />
    </Suspense>
  );
}
