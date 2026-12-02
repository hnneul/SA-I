import type { SajuInfo } from "./store";

const pad = (n: number) => String(n).padStart(2, "0");

/** "2003.07.21 · 양력" (음력이면 "2003.07.21 · 음력", 윤달이면 "2003.07.21 · 음력 · 윤달") */
export function formatBirthDate(d: Pick<SajuInfo, "year" | "month" | "day" | "calendar" | "leapMonth">) {
  const base = `${d.year}.${pad(d.month)}.${pad(d.day)}`;
  if (d.calendar === "solar") return `${base} · 양력`;
  return d.leapMonth ? `${base} · 음력 · 윤달` : `${base} · 음력`;
}

// 끝 글자 받침 여부. 숫자는 읽는 소리로 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔)
function endsWithBatchim(name: string) {
  const ch = name[name.length - 1] ?? "";
  if (/\d/.test(ch)) return "013678".includes(ch);
  const c = ch.charCodeAt(0) - 0xac00;
  return c >= 0 && c < 11172 && c % 28 !== 0;
}

/** 이름 끝 글자 받침에 따라 "이가"/"가" ("행운이가", "몽이가") */
export function withSubject(name: string) {
  return endsWithBatchim(name) ? `${name}이가` : `${name}가`;
}

/** "행운" → "행운이", "몽이" → "몽이", "몽1" → "몽1이" (부를 때) */
export function callName(name: string) {
  return endsWithBatchim(name) ? `${name}이` : name;
}

/** "08:00" → "오전 8:00" */
export function formatAmPm(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${h12}:${String(m).padStart(2, "0")}`;
}
