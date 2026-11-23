"use client";

import { useSyncExternalStore } from "react";
import { characterFromSaju } from "@/mocks/saju";
import type { Element } from "./characterAssets";
import type { TalismanId } from "@/mocks/talisman";
import type { Zodiac } from "./characters";

// 백엔드 연동 전까지 쓰는 임시 저장소 (브라우저 localStorage)
// 나중에 API가 생기면 이 파일의 함수들을 API 호출로 바꾸면 됨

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

export type Mood = "차분함" | "기쁨" | "설렘" | "불안" | "지침";
export type Feedback = "잘 맞았어요" | "조금 달랐어요" | "전혀 달랐어요";

/** 하루 기록 (은하계의 별 하나) */
export type DayRecord = {
  talisman: TalismanId;
  /** 은하계에 저장했는지 (저장하면 별이 생김) */
  saved: boolean;
  /** 메모를 남기면 별이 밝게 빛남 */
  memo?: { text: string; mood?: Mood; at: string };
  feedback?: Feedback;
};

export type ChatMessage = { from: "bot" | "me"; text: string; date: string };

/** 저장한 대화 (기록 모아보기 > 챗 대화) */
export type SavedChat = { id: string; title: string; date: string; messages: ChatMessage[]; folder?: string; updatedAt?: string };

export type AppState = {
  loggedIn: boolean;
  keepLogin: boolean;
  loginMethod: "email" | null;
  user: {
    name: string;
    nickname: string;
    email: string;
    joinedAt: string;
  } | null;
  saju: SajuInfo | null;
  /** 캐릭터 = 띠(zodiac) + 오행(element). 이 두 값으로 riv·이미지 경로가 정해짐 */
  character: { zodiac: Zodiac; element: Element; name: string } | null;
  /** 부적을 마지막으로 뽑은 날 (YYYY-MM-DD) */
  talismanDate: string | null;
  /** 날짜(YYYY-MM-DD)별 부적·메모 기록 */
  days: Record<string, DayRecord>;
  chats: SavedChat[];
  /** 대화 폴더 이름들 (예시 폴더 포함, 처음엔 비어 있으면 예시 폴더를 씀) */
  folders: string[] | null;
  /** 지운 대화 id (예시 대화도 숨김) */
  deletedChats: string[];
  /** 달(YYYY-MM)마다 고른 십이지신 별자리 */
  constellations: Record<string, Zodiac>;
  notifications: {
    fortune: boolean;
    fortuneTime: string; // "08:00"
    characterTalk: boolean;
    quietNight: boolean;
    marketing: boolean;
    /** 맞춤: 메모와 저장한 대화의 주제로 부적과 캐릭터의 말을 맞춤 (원문은 보내지 않음) */
    personalize: boolean;
  };
  /** "최근 기록도 함께 볼까요?" 안내에 답했는지 */
  personalizeAsked: boolean;
};

const KEY = "sai-state-v1";

const initialState: AppState = {
  loggedIn: false,
  keepLogin: true,
  loginMethod: null,
  user: null,
  saju: null,
  character: null,
  talismanDate: null,
  days: {},
  chats: [],
  folders: null,
  deletedChats: [],
  constellations: {},
  notifications: {
    fortune: true,
    fortuneTime: "08:00",
    characterTalk: false,
    quietNight: true,
    marketing: false,
    personalize: false,
  },
  personalizeAsked: false,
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

/** 오늘 날짜 YYYY-MM-DD */
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
