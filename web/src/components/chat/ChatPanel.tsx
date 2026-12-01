"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRightIcon, CloseIcon, FolderIcon, PlusIcon } from "@/components/icons";
import { fetchChats, fetchFolders, shortDate, type ChatFolder, type ChatSummary } from "@/lib/records";
import { todayKey } from "@/lib/store";

// 대화방 오른쪽 기록 패널 (피그마 07-B 03-A·03-D, 폴더 안 대화면 11-Q)
// 새 대화 · 폴더 3개 · 최근 대화 5개(지금 대화 회색) · 전체 기록 보기
export default function ChatPanel({ open, onClose, current, folder }: { open: boolean; onClose: () => void; current: string | null; folder: string | null }) {
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [folders, setFolders] = useState<ChatFolder[] | null>(null);

  useEffect(() => {
    if (!open) return;
    fetchChats("", folder ?? "").then(setChats, () => setChats([]));
    fetchFolders().then(setFolders, () => setFolders([]));
  }, [open, folder]);

  if (!open) return null;
  const folderName = (id: string | null) => folders?.find((f) => f.id === id)?.name;
  const dateLabel = (c: ChatSummary) => {
    const k = todayKey(new Date(c.updated_at));
    return k === todayKey() ? "오늘" : shortDate(k);
  };

  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-app">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40 animate-[fade-in_.2s_ease-out]" />
      <aside role="dialog" aria-modal="true" aria-label="대화 기록" className="absolute inset-y-0 right-0 flex w-[314px] max-w-[85%] flex-col bg-[#f9fafa] pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 shrink-0 items-center px-6">
          <h2 className="min-w-0 flex-1 truncate text-[17px] font-bold">{folder ? (folderName(folder) ?? "") : "대화 기록"}</h2>
          <button type="button" aria-label="닫기" onClick={onClose} className="-mr-1.5 p-1.5">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          <Link href={folder ? `/chat/room?folder=${folder}` : "/chat/room"} className="flex h-12 items-center gap-3 text-[15px]">
            <PlusIcon className="h-5 w-5" />새 대화
          </Link>

          {!folder && (
            <>
              <h3 className="mt-4 text-[13px] text-ink-sub">폴더</h3>
              {folders &&
                (folders.length ? (
                  <ul className="mt-1">
                    {folders.slice(0, 3).map((f) => (
                      <li key={f.id}>
                        <Link href={`/chat/history?folder=${f.id}`} className="flex h-12 items-center gap-3">
                          <FolderIcon />
                          <span className="min-w-0 flex-1 truncate text-[15px]">{f.name}</span>
                          <span className="text-[13px] text-ink-muted">{f.count}개</span>
                          <ChevronRightIcon className="h-5 w-5 text-ink-sub" strokeWidth={1.8} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[13px] text-ink-sub">아직 만든 폴더가 없어요.</p>
                ))}
            </>
          )}

          <h3 className="mt-6 text-[13px] text-ink-sub">대화</h3>
          {chats &&
            (chats.length ? (
              <ul className="mt-1">
                {chats.slice(0, 5).map((c) => (
                  <li key={c.id}>
                    <Link href={`/chat/room?id=${c.id}`} className={`-mx-3 block rounded-[12px] px-3 py-2.5 ${c.id === current ? "bg-[#f0f0f0]" : ""}`}>
                      <p className="truncate text-[15px]">{c.title}</p>
                      <p className="mt-0.5 text-[12px] text-ink-muted">
                        {dateLabel(c)}
                        {!folder && folderName(c.folder_id) && ` · ${folderName(c.folder_id)}`}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-24 text-center">
                <p className="text-[18px] font-bold">아직 대화가 없어요.</p>
                <p className="mt-1 text-[13px] text-ink-sub">새 대화를 시작해 보세요.</p>
              </div>
            ))}
        </div>
        <Link
          href={`/chat/history?${new URLSearchParams({ ...(folder && { folder }), ...(current && { current }) })}`}
          className="mx-6 mb-[max(24px,env(safe-area-inset-bottom))] flex h-12 shrink-0 items-center text-[14px] font-medium"
        >
          <span className="flex-1">전체 기록 보기</span>
          <ChevronRightIcon className="h-5 w-5" strokeWidth={1.8} />
        </Link>
      </aside>
    </div>
  );
}
