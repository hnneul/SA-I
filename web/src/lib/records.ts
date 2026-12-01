// 은하계·기록 모아보기에서 쓰는 기록 읽기/쓰기. 날짜 기록은 서버(/api/galaxy)에서 받아 이 기기 상태에 합쳐 둠

import type { Zodiac } from "./characters";
import { talismanForDate } from "@/mocks/talisman";
import { getState, setState, todayKey, type AppState, type DayRecord, type Mood } from "./store";

/** 모든 날의 기록 */
export function allDays(s: AppState = getState()): Record<string, DayRecord> {
  return s.days;
}

export type GalaxyRow = { date: string; talisman: DayRecord["talisman"]; saved: boolean; mood: Mood | null; memo: string | null; memo_at: string | null };
export type GalaxyMonth = { month: string; constellation: Zodiac | null; days: GalaxyRow[] };

/** 서버 기록을 이 기기 상태에 덮어씀 (홈·기록 모아보기·그날 기록이 같은 값을 보게) */
function syncRows(rows: GalaxyRow[]) {
  setState((p) => {
    const days = { ...p.days };
    for (const r of rows) {
      const rest = { ...days[r.date] };
      delete rest.memo;
      days[r.date] = { ...rest, talisman: r.talisman, saved: r.saved, ...(r.memo ? { memo: { text: r.memo, mood: r.mood ?? undefined, at: r.memo_at ?? r.date } } : {}) };
    }
    return { days };
  });
}

/** F-07 이번 달(또는 month) 은하계 */
export async function fetchGalaxy(month?: string): Promise<GalaxyMonth> {
  const res = await fetch(`/api/galaxy${month ? `?month=${month}` : ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`galaxy ${res.status}`);
  const data = (await res.json()) as GalaxyMonth;
  syncRows(data.days);
  return data;
}

/** 이번 달 별자리를 아직 안 골라서 저장 못 함 → /galaxy/constellation 으로 보냄 */
export class ConstellationRequired extends Error {}

/** 오늘의 부적을 은하계에 저장 (+ 조각) */
export async function saveToday(body: { mood?: Mood | null; memo?: string | null } = {}): Promise<void> {
  const res = await fetch("/api/galaxy/today", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (res.status === 409 && (await res.clone().json()).code === "constellation_required") throw new ConstellationRequired();
  if (!res.ok) throw new Error(`galaxy today ${res.status}`);
  syncRows([await res.json()]);
}

/** 대화 목록 한 줄 (GET /api/chats) */
export type ChatSummary = { id: string; title: string; folder_id: string | null; updated_at: string };

/** 내 대화 목록, 최근 순. q가 있으면 제목·내용 검색, folder가 있으면 그 폴더 대화만 */
export async function fetchChats(q = "", folder = ""): Promise<ChatSummary[]> {
  const res = await fetch(`/api/chats?${new URLSearchParams({ ...(q && { q }), ...(folder && { folder }) })}`);
  if (!res.ok) throw new Error(`chats ${res.status}`);
  return res.json();
}

export type ChatFolder = { id: string; name: string; count: number };

/** 내 챗 폴더, 만든 순 */
export async function fetchFolders(): Promise<ChatFolder[]> {
  const res = await fetch("/api/chats/folders");
  if (!res.ok) throw new Error(`folders ${res.status}`);
  return res.json();
}

export function dayRecord(key: string, s: AppState = getState()): DayRecord | undefined {
  return allDays(s)[key];
}

/** 오늘 상태: 뽑기 전 · 뽑았지만 저장 전 · 구간만 이어짐(조각 전) · 빛나는 별(조각 있음) */
export type TodayStar = "none" | "unsaved" | "line" | "bright";
export function todayStar(s: AppState = getState()): TodayStar {
  const r = s.days[todayKey()];
  if (!r) return "none";
  if (!r.saved) return "unsaved";
  return r.memo ? "bright" : "line";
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
