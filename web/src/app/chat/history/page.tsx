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
import { fetchChats, fetchFolders, shortDate, type ChatFolder, type ChatSummary } from "@/lib/records";
import { todayKey } from "@/lib/store";

// 대화 기록 (피그마 07-B 02~13): 로고 + 검색 · 폴더(+ 새 폴더) · 전체 대화(··· 이름 바꾸기 / 폴더로 이동 / 대화 삭제) · 새 대화
// ?current=대화id 지금 열린 대화를 회색으로 · ?search=1 검색 · ?folder=폴더id 폴더 안 대화 (07-B 11, 빈 상태)
// ponytail: 목록은 최근 100개까지
function History() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("current");
  const folderId = params.get("folder") ?? "";

  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(!!params.get("search"));
  const [menu, setMenu] = useState<ChatSummary | null>(null);
  const [rename, setRename] = useState<{ chat: ChatSummary; title: string } | null>(null);
  const [remove, setRemove] = useState<ChatSummary | null>(null);
  const [folders, setFolders] = useState<ChatFolder[] | null>(null);
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [move, setMove] = useState<{ chat: ChatSummary; to: string | null } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const q = searching ? query.trim() : "";
  useEffect(() => {
    let alive = true;
    // 검색은 입력이 멈추고 0.3초 뒤에 요청
    const t = setTimeout(
      () =>
        fetchChats(q, folderId)
          .then((list) => alive && (setChats(list), setFailed(false)))
          .catch(() => alive && setFailed(true)),
      q ? 300 : 0,
    );
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q, folderId]);

  // 폴더 이름·대화 수 (실패하면 폴더 줄만 안 보임)
  const loadFolders = () => fetchFolders().then(setFolders, () => {});
  useEffect(() => {
    loadFolders();
  }, []);
  const folder = folders?.find((f) => f.id === folderId);
  const folderName = (id: string | null) => folders?.find((f) => f.id === id)?.name;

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
    if (chat.folder_id) loadFolders();
    showToast("대화를 삭제했어요.");
  };

  const createFolder = async () => {
    const name = newFolder?.trim();
    if (!name) return;
    const r = await fetch("/api/chats/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }).catch(() => null);
    if (!r?.ok) return showToast((await r?.json().catch(() => null))?.message ?? "폴더를 만들지 못했어요.");
    const f: ChatFolder = await r.json();
    setFolders((list) => [...(list ?? []), f]);
    setNewFolder(null);
    showToast("폴더를 만들었어요.");
  };

  const moveChat = async () => {
    if (!move?.to) return;
    const { chat, to } = move;
    setMove(null);
    const r = await fetch(`/api/chats/${chat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder_id: to }),
    }).catch(() => null);
    if (!r?.ok) return showToast("폴더로 옮기지 못했어요.");
    // 폴더 안에서 다른 폴더로 옮기면 이 목록에서 빠짐
    setChats((list) => list?.flatMap((c) => (c.id !== chat.id ? [c] : folderId ? [] : [{ ...c, folder_id: to }])) ?? null);
    loadFolders();
    showToast(`${folderName(to)} 폴더로 옮겼어요.`);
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
        <p className="mt-0.5 text-[12px] text-ink-muted">
          {dateLabel(c)}
          {!folderId && folderName(c.folder_id) && ` · ${folderName(c.folder_id)}`}
        </p>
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
  ) : folderId ? (
    chats.length ? (
      <>
        <p className="mt-2 text-[13px] text-ink-sub">대화 {chats.length}개</p>
        <ul className="mt-1">{chats.map(row)}</ul>
      </>
    ) : (
      <div className="mt-40 flex flex-col items-center text-center">
        <Image src="/images/mascot/folder-empty.webp" alt="" width={199} height={155} className="h-auto w-[199px]" />
        <p className="mt-4 text-[22px] font-bold">폴더가 비어있어요.</p>
        <p className="mt-1 text-[14px] text-ink-sub">대화를 담아주세요.</p>
      </div>
    )
  ) : chats.length ? (
    <ul className="mt-1">{chats.map(row)}</ul>
  ) : (
    <p className="mt-10 text-center text-[14px] text-ink-sub">아직 대화가 없어요</p>
  );

  return (
    <main className="flex h-dvh flex-col">
      <Header back onBack={searching ? () => (setSearching(false), setQuery("")) : undefined} title={searching ? "대화 검색" : folderId ? (folder?.name ?? "") : "대화 기록"} />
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
          ) : folderId ? null : (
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
              {/* 폴더 · 새 폴더 */}
              <div className="mt-4 flex h-11 items-center">
                <h2 className="flex-1 text-[12px] text-ink-sub">폴더</h2>
                <button type="button" aria-label="새 폴더 만들기" onClick={() => setNewFolder("")} className="-mr-2.5 flex h-11 w-11 items-center justify-center">
                  <PlusIcon />
                </button>
              </div>
              {!!folders?.length && (
                <ul>
                  {folders.map((f) => (
                    <li key={f.id}>
                      <Link href={`/chat/history?folder=${f.id}`} className="-mx-2 flex h-12 items-center gap-3 rounded-[12px] px-2 active:bg-black/[0.04]">
                        <FolderIcon />
                        <span className="min-w-0 flex-1 truncate text-[15px]">{f.name}</span>
                        <span className="text-[13px] text-ink-muted">{f.count}개</span>
                        <ChevronRightIcon className="h-5 w-5 text-ink-sub" strokeWidth={1.8} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <hr className="mt-4 mb-3 border-line" />
              <h2 className="text-[12px] text-ink-sub">전체 대화</h2>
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
              <SheetItem icon={<FolderIcon />} onClick={() => (setMove({ chat: menu, to: menu.folder_id }), setMenu(null))}>
                폴더로 이동
              </SheetItem>
              <SheetItem icon={<TrashIcon />} danger onClick={() => (setRemove(menu), setMenu(null))}>
                대화 삭제
              </SheetItem>
            </ul>
          </>
        )}
      </BottomSheet>

      {/* 10 · 폴더로 이동 */}
      <BottomSheet open={!!move} onClose={() => setMove(null)}>
        {move && (
          <>
            <div className="flex items-center">
              <h2 className="flex-1 text-[17px] font-bold">폴더로 이동</h2>
              <button type="button" aria-label="닫기" onClick={() => setMove(null)}>
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            {folders?.length ? (
              <ul className="mt-3 max-h-[40dvh] space-y-3 overflow-y-auto" role="radiogroup" aria-label="옮길 폴더">
                {folders.map((f) => {
                  const on = move.to === f.id;
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setMove({ ...move, to: f.id })}
                        className={`flex h-12 w-full items-center gap-2 rounded-[20px] px-4 text-left ${on ? "bg-[#f0f0f0] font-bold" : "border border-line text-ink-sub"}`}
                      >
                        <FolderIcon />
                        <span className="min-w-0 flex-1 truncate text-[15px]">{f.name}</span>
                        {on && <CheckIcon className="h-5 w-5" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-[14px] text-ink-sub">아직 폴더가 없어요. 대화 기록의 + 로 폴더를 먼저 만들어 주세요.</p>
            )}
            <Button className="mt-4" disabled={!move.to || move.to === move.chat.folder_id} onClick={moveChat}>
              이 폴더로 이동
            </Button>
          </>
        )}
      </BottomSheet>

      {/* 12 · 새 폴더 만들기 */}
      <Dialog
        pill
        open={newFolder !== null}
        title="폴더 만들기"
        cancelLabel="취소"
        confirmLabel="만들기"
        confirmDisabled={!newFolder?.trim()}
        onCancel={() => setNewFolder(null)}
        onConfirm={createFolder}
      >
        {newFolder !== null && (
          <input
            autoFocus
            value={newFolder}
            onChange={(e) => setNewFolder([...e.target.value].slice(0, 20).join(""))}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && createFolder()}
            placeholder="폴더 이름"
            aria-label="폴더 이름"
            className="mt-4 h-12 w-full rounded-[14px] border-[1.5px] border-primary px-4 text-[15px] outline-none"
          />
        )}
      </Dialog>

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

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path d="M3.5 6.5a1 1 0 0 1 1-1h5l2 2.5h8a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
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
