// 은하계·기록 모아보기에서 쓰는 기록 읽기/쓰기 (지금은 내 기록 + 예시 기록을 합쳐 보여줌)

import { talismanForDate } from "@/mocks/talisman";
import { getState, setState, todayKey, type AppState, type DayRecord, type Feedback, type Mood, type SavedChat } from "./store";

/** 모든 날의 기록 (예시 기록 위에 내 기록을 덮어씀) */
export function allDays(s: AppState = getState()): Record<string, DayRecord> {
  return s.days;
}

/** 모든 대화 (내 대화가 같은 id의 예시 대화를 덮어씀), 마지막 메시지 순 */
export function allChats(s: AppState = getState()): SavedChat[] {
  const gone = new Set(s.deletedChats ?? []);
  const last = (c: SavedChat) => c.updatedAt ?? c.date;
  return s.chats.filter((c) => !gone.has(c.id)).sort((a, b) => (last(a) < last(b) ? 1 : -1));
}

/** 대화 폴더 (처음엔 예시 폴더) */
export function allFolders(s: AppState = getState()): string[] {
  return s.folders ?? [];
}

export function patchChat(id: string, patch: Partial<SavedChat>) {
  const c = findChat(id);
  if (c) upsertChat({ ...c, ...patch });
}

export function deleteChat(id: string) {
  setState((p) => ({ chats: p.chats.filter((c) => c.id !== id), deletedChats: [...(p.deletedChats ?? []), id] }));
}

export function addFolder(name: string) {
  setState((p) => ({ folders: [...(p.folders ?? []).filter((f) => f !== name), name] }));
}

export function dayRecord(key: string, s: AppState = getState()): DayRecord | undefined {
  return allDays(s)[key];
}

/** 오늘의 별 상태: 뽑기 전 · 뽑았지만 저장 전 · 희미함(메모 전) · 밝음(메모 있음) */
export function todayStar(s: AppState = getState()): "none" | "unsaved" | "faint" | "bright" {
  const r = s.days[todayKey()];
  if (!r) return "none";
  if (!r.saved) return "unsaved";
  return r.memo ? "bright" : "faint";
}

export function saveDraw(key: string, talisman = talismanForDate(key)) {
  setState((p) => ({ talismanDate: key, days: { ...p.days, [key]: { ...p.days[key], talisman, saved: p.days[key]?.saved ?? false } } }));
}

export function saveToGalaxy(key: string) {
  setState((p) => {
    const r = p.days[key] ?? { talisman: talismanForDate(key), saved: false };
    return { days: { ...p.days, [key]: { ...r, saved: true } } };
  });
}

/** 예시 기록이어도 내 기록으로 옮겨서 고침 */
function patchDay(key: string, patch: Partial<DayRecord>) {
  setState((p) => {
    const base = p.days[key] ?? allDays(p)[key] ?? { talisman: talismanForDate(key), saved: true };
    return { days: { ...p.days, [key]: { ...base, ...patch } } };
  });
}

export function saveMemo(key: string, text: string, mood?: Mood) {
  patchDay(key, { saved: true, memo: { text, mood, at: new Date().toISOString() } });
}

export function saveFeedback(key: string, feedback: Feedback) {
  patchDay(key, { feedback });
}

export function upsertChat(chat: SavedChat) {
  setState((p) => ({ chats: [chat, ...p.chats.filter((c) => c.id !== chat.id)] }));
}

export function findChat(id: string, s: AppState = getState()) {
  return allChats(s).find((c) => c.id === id);
}

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
export const parseKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
/** "11월 4일" */
export const shortDate = (key: string) => {
  const d = parseKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};
/** "11월 4일 수요일" */
export const longDate = (key: string) => `${shortDate(key)} ${WEEKDAYS[parseKey(key).getDay()]}`;
/** "2026년 11월 4일 수요일" */
export const fullDate = (key: string) => `${parseKey(key).getFullYear()}년 ${longDate(key)}`;
/** "오후 9:41" */
export const timeLabel = (iso: string) => {
  const d = new Date(iso);
  const h = d.getHours();
  return `${h < 12 ? "오전" : "오후"} ${h % 12 === 0 ? 12 : h % 12}:${String(d.getMinutes()).padStart(2, "0")}`;
};
