"use client";

import { useSyncExternalStore } from "react";
import type { Fortune } from "@/lib/server/fortune";
import type { ElementKey } from "./sajuMap";
import { characterFromSaju } from "@/mocks/saju";
import type { Element } from "./characterAssets";
import type { TalismanId } from "@/mocks/talisman";
import type { Zodiac } from "./characters";
import type { SajuResult } from "./server/saju";

// 화면에서 공유하는 상태와 기기 설정을 브라우저 localStorage에 저장한다.
// 사주·캐릭터·부적 등 서버 데이터는 API로 조회·저장하고 화면 상태에 반영한다.

export type CalendarType = "solar" | "lunar";
export type Gender = "female" | "male";
/** 사주를 본 경험 (맞춤 풀이 말투에 씀) */
export type SajuExperience = "new" | "familiar";

export type SajuInfo = {
  year: number;
  month: number; // 1~12
  day: number;
  calendar: CalendarType;
  leapMonth: boolean;
  /** "14:30" 형식, 모르면 null */
  time: string | null;
  gender: Gender;
  /** 태어난 곳 "경기도 수원시" (태어난 시간을 지역에 맞춰 계산하는 데 씀), 모르면 null */
  place: string | null;
  experience?: SajuExperience | null;
};

export type Mood = "기쁨" | "평온" | "보통" | "지침" | "불안" | "슬픔";
export const MOODS: Mood[] = ["기쁨", "평온", "보통", "지침", "불안", "슬픔"];

/** 하루 기록 (은하계의 별 하나) */
export type DayRecord = {
  talisman: TalismanId;
  /** 은하계에 저장했는지 (저장하면 별이 생김) */
  saved: boolean;
  /** 메모를 남기면 별이 밝게 빛남 */
  memo?: { text: string; moods: Mood[]; at: string };
};

export type ChatMessage = { from: "bot" | "me"; text: string; date: string; crisis?: import("./chatCrisis").Crisis };

export type AppState = {
  loggedIn: boolean;
  keepLogin: boolean;
  loginMethod: "email" | null;
  user: {
    name: string;
    nickname: string;
    email: string;
    joinedAt: string;
    /** 15-A 프로필 사진 주소 (없으면 캐릭터 이미지) */
    avatarUrl?: string | null;
  } | null;
  saju: SajuInfo | null;
  /** 서버가 계산한 사주 결과 (POST /api/saju 응답) */
  sajuResult: SajuResult | null;
  /** 캐릭터 = 띠(zodiac) + 오행(element). 이 두 값으로 riv·이미지 경로가 정해짐 */
  character: { zodiac: Zodiac; element: Element; name: string } | null;
  /** 부적을 마지막으로 뽑은 날 (YYYY-MM-DD) */
  talismanDate: string | null;
  /** 날짜(YYYY-MM-DD)별 부적·메모 기록 */
  days: Record<string, DayRecord>;
  notifications: {
    fortune: boolean;
    fortuneTime: string; // "08:00"
    characterTalk: boolean;
    quietNight: boolean;
    marketing: boolean;
  };
};

const KEY = "sai-state-v1";

const initialState: AppState = {
  loggedIn: false,
  keepLogin: true,
  loginMethod: null,
  user: null,
  saju: null,
  sajuResult: null,
  character: null,
  talismanDate: null,
  days: {},
  notifications: {
    fortune: true,
    fortuneTime: "08:00",
    characterTalk: false,
    quietNight: true,
    marketing: false,
  },
};

let state: AppState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state = { ...initialState, ...saved, notifications: { ...initialState.notifications, ...saved.notifications } };
    }
    // 예전에 저장된 캐릭터에는 오행이 없어서 사주로 다시 채움
    if (state.character && !state.character.element) {
      state = { ...state, character: { ...state.character, ...characterFromSaju(state.saju ?? { year: 2004 }) } };
    }
  } catch {
    // 저장소를 못 쓰는 환경(사생활 보호 모드 등)이면 메모리에서만 유지
  }
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 무시
  }
}

export function getState(): AppState {
  load();
  return state;
}

export function setState(patch: Partial<AppState> | ((prev: AppState) => Partial<AppState>)) {
  load();
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  save();
  listeners.forEach((l) => l());
}

export function resetState() {
  state = initialState;
  save();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 화면에서 상태를 읽을 때 사용 */
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => initialState);
}

/**
 * F-01 사주 계산 요청 → 성공하면 입력값과 결과를 저장
 * 실패하거나 캐릭터 값이 없으면 아무것도 저장하지 않고 throw (화면은 입력값을 그대로 두고 실패 문구를 보여줌)
 */
export async function submitSaju(saju: SajuInfo): Promise<SajuResult> {
  const res = await fetch("/api/saju", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...saju, birthPlace: saju.place }),
  });
  if (!res.ok) throw new Error(`saju ${res.status}`);
  const result = (await res.json()) as SajuResult;
  if (!result.character?.zodiac || !result.character?.element) throw new Error("no character");
  setState({ saju, sajuResult: result });
  return result;
}

/** F-02 캐릭터 생성 요청 → 서버가 정한 캐릭터(띠·오행)와 이름을 저장. 실패하면 throw */
/** 캐릭터 생성. 실패하면 status(0 = 연결 끊김·시간 초과)와 서버 문구를 담아 throw */
export async function submitCharacter(name: string) {
  const res = await fetch("/api/characters", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => null);
  if (!res?.ok) {
    const message = res ? ((await res.json().catch(() => null))?.message as string | undefined) : undefined;
    throw Object.assign(new Error(message ?? "characters"), { status: res?.status ?? 0 });
  }
  const character = (await res.json()) as NonNullable<AppState["character"]>;
  setState({ character });
}

/** 15-A 캐릭터 이름 수정. 실패하면 throw */
export async function renameCharacter(name: string) {
  const res = await fetch("/api/characters/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`rename ${res.status}`);
  setState({ character: (await res.json()) as NonNullable<AppState["character"]> });
}

export async function renameUser(name: string) {
  const res = await fetch("/api/users/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`rename user ${res.status}`);
  const saved = (await res.json()).name as string;
  setState((s) => (s.user ? { user: { ...s.user, name: saved, nickname: saved } } : {}));
}

// 15-A 프로필 사진 올리기(잘라 낸 JPEG) · null이면 캐릭터 이미지로 되돌리기
export async function setAvatar(photo: Blob | null) {
  let avatarUrl: string | null = null;
  if (photo) {
    const body = new FormData();
    body.append("file", photo, "avatar.jpg");
    const res = await fetch("/api/users/me/avatar", { method: "POST", body });
    if (!res.ok) throw new Error(`avatar ${res.status}`);
    avatarUrl = (await res.json()).avatarUrl;
  } else {
    const res = await fetch("/api/users/me/avatar", { method: "DELETE" });
    if (!res.ok) throw new Error(`avatar ${res.status}`);
  }
  setState((s) => (s.user ? { user: { ...s.user, avatarUrl } } : {}));
}

export type TodayTalisman = { date: string; iljin: string; talisman: TalismanId; myElement: ElementKey; todayElement: ElementKey };

/** 오늘 뽑은 부적 (안 뽑았으면 null). method POST 면 뽑기, 이미 뽑았으면 같은 결과 */
export async function todayTalisman(method: "GET" | "POST" = "GET"): Promise<TodayTalisman | null> {
  const res = await fetch("/api/talismans/today", { method });
  if (!res.ok) throw new Error(`talismans ${res.status}`);
  return res.json();
}

/** 부적이 나온 이유 (부적을 뽑은 뒤). 처음 한 번은 서버가 AI로 만들어서 몇 초 걸리고 크레딧을 씀 */
export async function todayFortune(): Promise<Fortune> {
  const res = await fetch("/api/fortunes/today");
  if (!res.ok) throw new Error(`fortunes ${res.status}`);
  return res.json();
}

/** 오늘 날짜 YYYY-MM-DD */
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
