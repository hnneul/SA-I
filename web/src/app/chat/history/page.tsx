"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import PopoverMenu, { type PopoverItem } from "@/components/chat/PopoverMenu";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import Logo from "@/components/Logo";
import { CheckIcon, ChevronRightIcon, CloseIcon, FolderIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { fetchChats, fetchFolders, shortDate, type ChatFolder, type ChatSummary } from "@/lib/records";
import { todayKey } from "@/lib/store";

// 대화 기록 (피그마 07-B 03~12): 로고 + 검색 · 폴더 3개(+ 새 폴더, 폴더 전체 보기) · 대화(··· 이름 바꾸기 / 폴더로 이동 / 대화 삭제) · 새 대화
// ?current=대화id 지금 열린 대화를 회색으로 · ?search=1 검색 · ?folders=1 전체 폴더 (03-C) · ?folder=폴더id 폴더 안 대화 (11, 폴더 관리)
// ponytail: 목록은 최근 100개까지
type NameDialog = { kind: "newFolder" | "chat" | "folder"; value: string; error: boolean; chat?: ChatSummary; then?: ChatSummary };
const NAME_DIALOG = {
  newFolder: { title: "폴더 만들기", confirm: "만들기", max: 20 },
  chat: { title: "대화 이름 바꾸기", confirm: "변경하기", max: 30 },
  folder: { title: "폴더 이름 바꾸기", confirm: "변경하기", max: 20 },
};

function History() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("current");
  const folderId = params.get("folder") ?? "";
  const allFolders = !!params.get("folders");

  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(!!params.get("search"));
  const [folders, setFolders] = useState<ChatFolder[] | null>(null);
  const [popover, setPopover] = useState<{ anchor: DOMRect; items: PopoverItem[] } | null>(null);
  const [nameDlg, setNameDlg] = useState<NameDialog | null>(null);
  const [removeChat, setRemoveChat] = useState<ChatSummary | null>(null);
  const [removeFolder, setRemoveFolder] = useState(false);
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

  // 폴더 이름·대화 수, 최근 사용순 (실패하면 폴더 줄만 안 보임)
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

  const api = (url: string, method: string, body?: object) =>
    fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) }).catch(() => null);
  const errorOf = async (r: Response | null, fallback: string) => (await r?.json().catch(() => null))?.message ?? fallback;

  // 폴더 만들기 · 대화 이름 · 폴더 이름. 비어 있으면 입력칸 아래 오류 (06-E)
  const saveName = async () => {
    if (!nameDlg) return;
    const value = nameDlg.value.trim();
    if (!value) return setNameDlg({ ...nameDlg, error: true });
    const { kind, chat, then } = nameDlg;
    if (kind === "newFolder") {
      const r = await api("/api/chats/folders", "POST", { name: value });
      if (!r?.ok) return showToast(await errorOf(r, "폴더를 만들지 못했어요."));
      const f: ChatFolder = await r.json();
      setFolders((list) => [f, ...(list ?? [])]);
      showToast("폴더를 만들었어요.");
      if (then) setMove({ chat: then, to: null }); // 이동 시트에서 왔으면 다시 이동 시트로
    } else if (kind === "chat" && chat) {
      const r = await api(`/api/chats/${chat.id}`, "PATCH", { title: value });
      if (!r?.ok) return showToast(await errorOf(r, "이름을 바꾸지 못했어요."));
      setChats((list) => list?.map((c) => (c.id === chat.id ? { ...c, title: value } : c)) ?? null);
    } else {
      const r = await api(`/api/chats/folders/${folderId}`, "PATCH", { name: value });
      if (!r?.ok) return showToast(await errorOf(r, "이름을 바꾸지 못했어요."));
      setFolders((list) => list?.map((f) => (f.id === folderId ? { ...f, name: value } : f)) ?? null);
    }
    setNameDlg(null);
  };

  const deleteChat = async () => {
    const chat = removeChat!;
    setRemoveChat(null);
    const r = await api(`/api/chats/${chat.id}`, "DELETE");
    if (!r?.ok) return showToast("대화를 삭제하지 못했어요.");
    setChats((list) => list?.filter((c) => c.id !== chat.id) ?? null);
    if (chat.folder_id) loadFolders();
    showToast("대화를 삭제했어요.");
  };

  const deleteFolder = async () => {
    setRemoveFolder(false);
    const r = await api(`/api/chats/folders/${folderId}`, "DELETE");
    if (!r?.ok) return showToast("폴더를 삭제하지 못했어요.");
    router.replace("/chat/history");
  };

  const moveChat = async () => {
    if (!move?.to) return;
    const { chat, to } = move;
    setMove(null);
    const r = await api(`/api/chats/${chat.id}`, "PATCH", { folder_id: to });
    if (!r?.ok) return showToast("폴더로 옮기지 못했어요.");
    // 폴더 안에서 다른 폴더로 옮기면 이 목록에서 빠짐
    setChats((list) => list?.flatMap((c) => (c.id !== chat.id ? [c] : folderId ? [] : [{ ...c, folder_id: to }])) ?? null);
    loadFolders();
    showToast(`${folderName(to)} 폴더로 옮겼어요.`);
  };

  const openChatMenu = (e: React.MouseEvent, c: ChatSummary) =>
    setPopover({
      anchor: e.currentTarget.getBoundingClientRect(),
      items: [
        { label: "이름 바꾸기", icon: <PencilIcon className="h-5 w-5" />, onClick: () => setNameDlg({ kind: "chat", value: c.title, error: false, chat: c }) },
        { label: "폴더로 이동", icon: <FolderIcon />, onClick: () => setMove({ chat: c, to: null }) },
        { label: "대화 삭제", icon: <TrashIcon />, danger: true, onClick: () => setRemoveChat(c) },
      ],
    });

  const openFolderMenu = (e: React.MouseEvent) =>
    setPopover({
      anchor: e.currentTarget.getBoundingClientRect(),
      items: [
        { label: "이름 바꾸기", icon: <PencilIcon className="h-5 w-5" />, onClick: () => setNameDlg({ kind: "folder", value: folder?.name ?? "", error: false }) },
        { label: "폴더 삭제", icon: <TrashIcon />, danger: true, onClick: () => setRemoveFolder(true) },
      ],
    });

  // updated_at은 UTC 시각이라 그대로 자르면 한국 아침엔 어제 날짜가 됨 → 내 시간대 날짜로
  const dateLabel = (c: ChatSummary) => {
    const k = todayKey(new Date(c.updated_at));
    return k === todayKey() ? "오늘" : shortDate(k);
  };

  const row = (c: ChatSummary) => (
    <li key={c.id} className={`-mx-2 flex items-center rounded-[12px] px-2 active:bg-black/[0.04] ${c.id === current ? "bg-[#f0f0f0]" : ""}`}>
      <Link href={`/chat/room?id=${c.id}`} className="min-w-0 flex-1 py-2.5">
        <p className="truncate text-[16px]">{c.title}</p>
        {!searching && (
          <p className="mt-0.5 text-[13px] text-ink-muted">
            {dateLabel(c)}
            {!folderId && folderName(c.folder_id) && ` · ${folderName(c.folder_id)}`}
          </p>
        )}
      </Link>
      <button
        type="button"
        aria-label={`${c.title} 더보기`}
        onClick={(e) => openChatMenu(e, c)}
        className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center text-[18px] leading-none text-ink-sub"
      >
        ···
      </button>
    </li>
  );

  const folderRow = (f: ChatFolder) => (
    <li key={f.id}>
      <Link href={`/chat/history?folder=${f.id}`} className="-mx-2 flex h-12 items-center gap-3 rounded-[12px] px-2 active:bg-black/[0.04]">
        <FolderIcon />
        <span className="min-w-0 flex-1 truncate text-[16px]">{f.name}</span>
        <span className="text-[13px] text-ink-muted">{f.count}개</span>
        <ChevronRightIcon className="h-5 w-5 text-ink-sub" strokeWidth={1.8} />
      </Link>
    </li>
  );

  const empty = (title: string, sub: string, mascot = false) => (
    <div className={`flex flex-col items-center text-center ${mascot ? "mt-10" : "mt-[30dvh]"}`}>
      {mascot && <Image src="/images/mascot/folder-empty.webp" alt="" width={199} height={155} className="h-auto w-[160px]" />}
      <p className={`font-bold ${mascot ? "mt-4 text-[22px]" : "text-[18px]"}`}>{title}</p>
      <p className="mt-1 text-[14px] text-ink-sub">{sub}</p>
    </div>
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
        <p className="mt-5 text-[13px] text-ink-sub">검색 결과 {chats.length}개</p>
        {chats.length ? <ul className="mt-1">{chats.map(row)}</ul> : <div className="-mt-[10dvh]">{empty("검색 결과가 없어요", "다른 검색어로 다시 찾아보세요.")}</div>}
      </>
    )
  ) : folderId ? (
    <>
      <p className="mt-2 text-[13px] text-ink-sub">대화 {chats.length}개</p>
      {chats.length ? <ul className="mt-1">{chats.map(row)}</ul> : empty("폴더가 비어있어요", "새 대화를 시작하거나 다른 대화를 담아주세요.")}
    </>
  ) : chats.length ? (
    <ul className="mt-1">{chats.map(row)}</ul>
  ) : (
    empty("아직 대화가 없어요.", "새 대화를 시작해 보세요.", true)
  );

  const others = move ? (folders ?? []).filter((f) => f.id !== move.chat.folder_id) : [];

  return (
    <main className="flex h-dvh flex-col">
      <Header
        back
        onBack={searching ? () => (setSearching(false), setQuery("")) : undefined}
        title={searching ? "대화 검색" : allFolders ? "전체 폴더" : folderId ? (folder?.name ?? "") : "대화 기록"}
        right={
          searching ? undefined : allFolders ? (
            <button type="button" aria-label="새 폴더 만들기" onClick={() => setNameDlg({ kind: "newFolder", value: "", error: false })} className="-mr-1.5 p-1.5">
              <PlusIcon />
            </button>
          ) : folderId ? (
            <button type="button" onClick={openFolderMenu} className="text-[14px] text-ink-sub">
              폴더 관리
            </button>
          ) : undefined
        }
      />
      <div className="flex-1 overflow-y-auto pb-4">
        <div className="px-6">
          {searching ? (
            <div className="mt-2 flex h-14 items-center gap-2 rounded-[20px] border-[1.5px] border-primary px-5">
              <SearchIcon className="h-5 w-5 shrink-0 text-ink" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="제목이나 내용 검색"
                aria-label="대화 검색"
                className="min-w-0 flex-1 text-[16px] outline-none placeholder:text-ink-muted"
              />
              {query && (
                <button type="button" aria-label="지우기" onClick={() => setQuery("")}>
                  <CloseIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          ) : allFolders ? (
            <ul className="mt-2">{folders?.map(folderRow)}</ul>
          ) : folderId ? null : (
            <>
              {/* 로고 + 검색 */}
              <div className="flex h-14 items-center">
                <Logo className="flex-1 text-[20px]" />
                <button
                  type="button"
                  aria-label="대화 검색"
                  onClick={() => setSearching(true)}
                  className="-mr-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-black/[0.02]"
                >
                  <SearchIcon className="h-5 w-5 text-ink" />
                </button>
              </div>
              {/* 폴더 · 새 폴더 (최근 사용 3개) */}
              <div className="mt-4 flex h-11 items-center">
                <h2 className="flex-1 text-[13px] text-ink-sub">폴더</h2>
                <button type="button" aria-label="새 폴더 만들기" onClick={() => setNameDlg({ kind: "newFolder", value: "", error: false })} className="-mr-2.5 flex h-11 w-11 items-center justify-center">
                  <PlusIcon />
                </button>
              </div>
              {folders &&
                (folders.length ? (
                  <ul>{folders.slice(0, 3).map(folderRow)}</ul>
                ) : (
                  <p className="text-[14px] text-ink-sub">폴더로 대화를 정리해 보세요.</p>
                ))}
              {(folders?.length ?? 0) > 3 && (
                <Link href="/chat/history?folders=1" className="mt-1 flex h-11 items-center justify-center text-[14px] text-[#555d5b]">
                  폴더 전체 보기
                </Link>
              )}
              <h2 className="mt-6 text-[13px] text-ink-sub">대화</h2>
            </>
          )}
          {!allFolders && list}
        </div>
      </div>
      {!searching && !allFolders && (
        <div className="px-6 pt-2 pb-[max(24px,env(safe-area-inset-bottom))]">
          <Button onClick={() => router.push(folderId ? `/chat/room?folder=${folderId}` : "/chat/room")}>새 대화</Button>
        </div>
      )}

      <Toast show={!!toast} bottom={96} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
        {toast}
      </Toast>

      <PopoverMenu anchor={popover?.anchor ?? null} items={popover?.items ?? []} onClose={() => setPopover(null)} />

      {/* 폴더로 이동 (10). 폴더가 없거나 지금 폴더뿐이면 폴더 만들기로 */}
      <BottomSheet open={!!move} onClose={() => setMove(null)}>
        {move && (
          <>
            <div className="flex items-center">
              <h2 className="flex-1 text-[18px] font-bold">폴더로 이동</h2>
              <button type="button" aria-label="닫기" onClick={() => setMove(null)}>
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-ink-sub">{others.length ? "이동할 폴더를 선택해 주세요." : "폴더를 만든 뒤 대화를 이동해 주세요."}</p>
            <ul className="mt-4 h-[300px] space-y-1 overflow-y-auto" role="radiogroup" aria-label="옮길 폴더">
              {folders?.map((f) => {
                const here = f.id === move.chat.folder_id;
                const on = move.to === f.id;
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={here}
                      onClick={() => setMove({ ...move, to: f.id })}
                      className={`flex h-12 w-full items-center gap-2 rounded-[20px] px-4 text-left ${on ? "bg-[#f0f0f0] font-bold" : ""} ${here ? "opacity-55" : ""}`}
                    >
                      <FolderIcon />
                      <span className="min-w-0 flex-1 truncate text-[15px]">{f.name}</span>
                      {here && <span className="text-[12px] text-ink-sub">현재 폴더</span>}
                    </button>
                  </li>
                );
              })}
              {!others.length &&
                (folders?.length
                  ? empty("이동할 다른 폴더가 없어요.", "현재 폴더에는 이미 담겨 있어요.")
                  : empty("아직 폴더가 없어요.", "새 폴더를 만들어 대화를 담아보세요."))}
            </ul>
            {others.length ? (
              <Button className="mt-4" disabled={!move.to} onClick={moveChat}>
                이동
              </Button>
            ) : (
              <Button className="mt-4" onClick={() => (setNameDlg({ kind: "newFolder", value: "", error: false, then: move.chat }), setMove(null))}>
                폴더 만들기
              </Button>
            )}
          </>
        )}
      </BottomSheet>

      {/* 폴더 만들기 (12) · 대화 이름 바꾸기 (06) · 폴더 이름 바꾸기 (11) */}
      <Dialog
        pill
        open={!!nameDlg}
        title={nameDlg ? NAME_DIALOG[nameDlg.kind].title : ""}
        cancelLabel="취소"
        confirmLabel={nameDlg ? NAME_DIALOG[nameDlg.kind].confirm : ""}
        onCancel={() => setNameDlg(null)}
        onConfirm={saveName}
      >
        {nameDlg && (
          <>
            <input
              autoFocus
              value={nameDlg.value}
              onChange={(e) => setNameDlg({ ...nameDlg, value: [...e.target.value].slice(0, NAME_DIALOG[nameDlg.kind].max).join(""), error: false })}
              onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && saveName()}
              placeholder={nameDlg.kind === "chat" ? "대화 이름" : "폴더 이름"}
              aria-label={nameDlg.kind === "chat" ? "대화 이름" : "폴더 이름"}
              aria-invalid={nameDlg.error}
              className={`mt-4 h-14 w-full rounded-[20px] border-[1.5px] px-5 text-[16px] outline-none ${nameDlg.error ? "border-[#dc2f3a]" : "border-primary"}`}
            />
            {nameDlg.error && (
              <p className="mt-1.5 text-left text-[13px] text-[#dc2f3a]" role="alert">
                이름을 입력해 주세요.
              </p>
            )}
          </>
        )}
      </Dialog>

      <Dialog
        open={!!removeChat}
        title="이 대화를 삭제할까요?"
        message={"대화 내용이 전체 기록과 폴더에서 사라져요.\n삭제하면 되돌릴 수 없어요."}
        cancelLabel="취소"
        confirmLabel="삭제하기"
        confirmTone="danger"
        onCancel={() => setRemoveChat(null)}
        onConfirm={deleteChat}
      />

      <Dialog
        open={removeFolder}
        title="이 폴더를 삭제할까요?"
        message={`‘${folder?.name ?? ""}’ 폴더만 삭제돼요.\n폴더 안 대화는 전체 기록에 남아요.`}
        cancelLabel="취소"
        confirmLabel="삭제하기"
        confirmTone="danger"
        onCancel={() => setRemoveFolder(false)}
        onConfirm={deleteFolder}
      />
    </main>
  );
}

export default function ChatHistoryPage() {
  return (
    <Suspense>
      <History />
    </Suspense>
  );
}
