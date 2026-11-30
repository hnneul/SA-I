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
import { CheckIcon, ChevronRightIcon, CloseIcon, PencilIcon, SearchIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { addFolder, allChats, allFolders, deleteChat, patchChat, shortDate } from "@/lib/records";
import { todayKey, useAppState, type SavedChat } from "@/lib/store";

// 대화 기록 (Figma v4 챗 자동 저장)
// 로고 + 검색 · 폴더(+ 만들기) · 대화(··· 이름 바꾸기 / 폴더로 이동 / 대화 삭제) · 새 대화
// ?folder=연애 폴더 안 · ?search=1 검색
function History() {
  const router = useRouter();
  const params = useSearchParams();
  const folder = params.get("folder");
  const s = useAppState();
  const chats = allChats(s);
  const folders = allFolders(s);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(!!params.get("search"));
  const [menu, setMenu] = useState<SavedChat | null>(null);
  const [rename, setRename] = useState<{ chat: SavedChat; title: string } | null>(null);
  const [move, setMove] = useState<{ chat: SavedChat; to: string | null } | null>(null);
  const [remove, setRemove] = useState<SavedChat | null>(null);
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const showToast = (t: string) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const dateLabel = (c: SavedChat) => {
    // updatedAt은 UTC 시각이라 그대로 자르면 한국 아침엔 어제 날짜가 됨 → 내 시간대 날짜로
    const k = c.updatedAt ? todayKey(new Date(c.updatedAt)) : c.date;
    return k === todayKey() ? "오늘" : shortDate(k);
  };
  const q = query.trim();
  const found = q ? chats.filter((c) => c.title.includes(q) || c.messages.some((m) => m.text.includes(q))) : [];

  // 대화 한 줄: 전체·검색은 제목만, 폴더 안은 날짜까지 (Figma 11.20)
  const row = (c: SavedChat, withDate = false) => (
    <li key={c.id} className="-mx-2 flex items-center rounded-[12px] px-2 active:bg-black/[0.04]">
      <Link href={`/chat/room?continue=${c.id}`} className={`min-w-0 flex-1 ${withDate ? "py-2.5" : "py-3"}`}>
        <p className="truncate text-[15px]">{c.title}</p>
        {withDate && <p className="mt-0.5 text-[12px] text-ink-muted">{dateLabel(c)}</p>}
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

  let body;
  if (searching) {
    body = (
      <div className="px-5">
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
        {q && (
          <>
            <p className="mt-5 text-[12px] text-ink-sub">검색 결과 {found.length}개</p>
            {found.length ? (
              <ul className="mt-1">{found.map((c) => row(c))}</ul>
            ) : (
              <p className="mt-6 text-center text-[14px] text-ink-sub">찾는 대화가 없어요</p>
            )}
          </>
        )}
      </div>
    );
  } else if (folder) {
    const inside = chats.filter((c) => c.folder === folder);
    body = (
      <div className="px-5">
        {inside.length ? (
          <>
            <p className="mt-1 text-[12px] text-ink-sub">대화 {inside.length}개</p>
            <ul className="mt-1">{inside.map((c) => row(c, true))}</ul>
          </>
        ) : (
          <div className="mt-[18dvh] flex flex-col items-center text-center">
            <Image src="/images/mascot/folder-empty.webp" alt="" width={550} height={477} className="w-[199px]" />
            <p className="mt-4 text-[20px] font-bold">폴더가 비어있어요.</p>
            <p className="mt-1 text-[14px] text-ink-sub">대화를 담아주세요.</p>
          </div>
        )}
      </div>
    );
  } else {
    body = (
      <div className="px-5">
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
        <section className="mt-2 border-b border-line pb-3">
          <div className="flex items-center">
            <h2 className="flex-1 text-[12px] text-ink-sub">폴더</h2>
            <button
              type="button"
              aria-label="폴더 만들기"
              onClick={() => setNewFolder("")}
              className="-mr-2 flex h-9 w-9 items-center justify-center text-[24px] leading-none font-light"
            >
              +
            </button>
          </div>
          <ul>
            {folders.map((f) => (
              <li key={f}>
                <Link href={`/chat/history?folder=${encodeURIComponent(f)}`} className="flex items-center gap-2.5 py-2.5">
                  <FolderIcon />
                  <span className="flex-1 text-[15px]">{f}</span>
                  <span className="text-[12px] text-ink-muted">{chats.filter((c) => c.folder === f).length}개</span>
                  <ChevronRightIcon className="h-4 w-4 text-ink-sub" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-4">
          <h2 className="text-[12px] text-ink-sub">대화</h2>
          {chats.length ? (
            <ul className="mt-1">{chats.map((c) => row(c))}</ul>
          ) : (
            <p className="mt-10 text-center text-[14px] text-ink-sub">아직 대화가 없어요</p>
          )}
        </section>
      </div>
    );
  }

  return (
    <main className="flex h-dvh flex-col">
      <Header back onBack={searching ? () => (setSearching(false), setQuery("")) : undefined} title={searching ? "대화 검색" : (folder ?? "대화 기록")} />
      <div className="flex-1 overflow-y-auto pb-4">{body}</div>
      {!searching && !folder && (
        <div className="px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))]">
          <Button onClick={() => router.push("/chat/room")}>
            <Image src="/images/icons/chat-new.webp" alt="" width={72} height={72} className="h-6 w-6" />새 대화
          </Button>
        </div>
      )}

      <Toast show={!!toast} bottom={folder ? 40 : 96} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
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
              <SheetItem icon={<FolderIcon />} onClick={() => (setMove({ chat: menu, to: menu.folder ?? null }), setMenu(null))}>
                폴더로 이동
              </SheetItem>
              <SheetItem icon={<TrashIcon />} danger onClick={() => (setRemove(menu), setMenu(null))}>
                대화 삭제
              </SheetItem>
            </ul>
          </>
        )}
      </BottomSheet>

      <BottomSheet open={!!move} onClose={() => setMove(null)}>
        {move && (
          <>
            <div className="flex items-center">
              <h2 className="flex-1 text-[17px] font-bold">폴더로 이동</h2>
              <button type="button" aria-label="닫기" onClick={() => setMove(null)}>
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label="폴더">
              {folders.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={move.to === f}
                  onClick={() => setMove({ ...move, to: f })}
                  className={`flex h-12 w-full items-center gap-2.5 rounded-[12px] border px-4 text-[15px] ${move.to === f ? "border-transparent bg-black/[0.06] font-bold" : "border-line"}`}
                >
                  <FolderIcon />
                  {f}
                </button>
              ))}
            </div>
            <Button
              className="mt-5"
              disabled={!move.to}
              onClick={() => {
                patchChat(move.chat.id, { folder: move.to ?? undefined });
                showToast(`${move.to} 폴더로 옮겼어요.`);
                setMove(null);
              }}
            >
              이 폴더로 이동
            </Button>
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
        onConfirm={() => {
          if (!rename?.title.trim()) return;
          patchChat(rename.chat.id, { title: rename.title.trim() });
          setRename(null);
        }}
      >
        {rename && (
          <input
            autoFocus
            value={rename.title}
            onChange={(e) => setRename({ ...rename, title: e.target.value.slice(0, 30) })}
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
        onConfirm={() => {
          if (remove) deleteChat(remove.id);
          setRemove(null);
        }}
      />

      <Dialog
        pill
        open={newFolder !== null}
        title="폴더 만들기"
        cancelLabel="취소"
        confirmLabel="만들기"
        confirmDisabled={!newFolder?.trim() || folders.includes(newFolder.trim())}
        onCancel={() => setNewFolder(null)}
        onConfirm={() => {
          const n = newFolder?.trim();
          if (!n || folders.includes(n)) return;
          addFolder(n);
          setNewFolder(null);
        }}
      >
        <input
          autoFocus
          value={newFolder ?? ""}
          onChange={(e) => setNewFolder(e.target.value.slice(0, 12))}
          placeholder="폴더 이름"
          aria-label="폴더 이름"
          className="mt-4 h-12 w-full rounded-[14px] border-[1.5px] border-primary px-4 text-[15px] outline-none placeholder:text-ink-muted"
        />
        {newFolder && folders.includes(newFolder.trim()) && <p className="mt-1.5 text-left text-[12px] text-error">이미 있는 폴더예요</p>}
      </Dialog>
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

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path d="M3 6.5A1.5 1.5 0 014.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0121 8.7v9.8a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5z" />
    </svg>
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
