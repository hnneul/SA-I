import type { SajuInfo } from "./store";

const pad = (n: number) => String(n).padStart(2, "0");

/** "2003.07.21 · 양력" (음력이면 "2003.07.21 · 음력", 윤달이면 "2003.07.21 · 음력 · 윤달") */
export function formatBirthDate(d: Pick<SajuInfo, "year" | "month" | "day" | "calendar" | "leapMonth">) {
  const base = `${d.year}.${pad(d.month)}.${pad(d.day)}`;
  if (d.calendar === "solar") return `${base} · 양력`;
  return d.leapMonth ? `${base} · 음력 · 윤달` : `${base} · 음력`;
}

/** "2003.07.21" (마이 목록처럼 짧게 쓸 때) */
export function formatShortDate(d: Pick<SajuInfo, "year" | "month" | "day">) {
  return `${d.year}.${pad(d.month)}.${pad(d.day)}`;
}

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

/** "11월 4일 화요일" */
export function formatKoreanDate(date = new Date()) {
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}`;
}

/** 이름 끝 글자 받침에 따라 "이가"/"가" ("행운이가", "몽이가") */
export function withSubject(name: string) {
  const last = name.charCodeAt(name.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return `${name}가`;
  return (last - 0xac00) % 28 === 0 ? `${name}가` : `${name}이가`;
}

/** "행운" → "행운이", "몽이" → "몽이" (부를 때) */
export function callName(name: string) {
  const last = name.charCodeAt(name.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return name;
  return (last - 0xac00) % 28 === 0 ? name : `${name}이`;
}

/** "08:00" → "오전 8:00" */
export function formatAmPm(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${h12}:${String(m).padStart(2, "0")}`;
}
