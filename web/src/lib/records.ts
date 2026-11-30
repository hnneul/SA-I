// 은하계·기록 모아보기·대화 기록에서 쓰는 기록 읽기/쓰기

import { talismanForDate } from "@/mocks/talisman";
import { getState, setState, type AppState, type DayRecord, type Mood, type SavedChat } from "./store";

/** 모든 날의 기록 */
export function allDays(s: AppState = getState()): Record<string, DayRecord> {
  return s.days;
}

/** 모든 대화, 마지막 메시지 순 */
export function allChats(s: AppState = getState()): SavedChat[] {
  const last = (c: SavedChat) => c.updatedAt ?? c.date;
  return [...s.chats].sort((a, b) => (last(a) < last(b) ? 1 : -1));
}

/** 대화 폴더 */
export function allFolders(s: AppState = getState()): string[] {
  return s.folders ?? [];
}

export function patchChat(id: string, patch: Partial<SavedChat>) {
  const c = findChat(id);
  if (c) upsertChat({ ...c, ...patch });
}

export function deleteChat(id: string) {
  setState((p) => ({ chats: p.chats.filter((c) => c.id !== id) }));
}

export function addFolder(name: string) {
  setState((p) => ({ folders: [...(p.folders ?? []).filter((f) => f !== name), name] }));
}

export function dayRecord(key: string, s: AppState = getState()): DayRecord | undefined {
  return s.days[key];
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

function patchDay(key: string, patch: Partial<DayRecord>) {
  setState((p) => {
    const base = p.days[key] ?? { talisman: talismanForDate(key), saved: true };
    return { days: { ...p.days, [key]: { ...base, ...patch } } };
  });
}

export function saveMemo(key: string, text: string, mood?: Mood) {
  patchDay(key, { saved: true, memo: { text, mood, at: new Date().toISOString() } });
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
