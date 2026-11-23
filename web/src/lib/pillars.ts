// 사주 8칸(네 기둥 × 윗칸·아랫칸) 계산 — 화면 확인용 간단 계산
// 절기는 해마다 하루쯤 달라질 수 있어 날짜를 고정해 둠. 음력 입력은 양력으로 보고 계산.
// 백엔드 사주 API(manseryeok)가 붙으면 그 결과(pillars)로 바꾸면 됨

import type { ElementKey } from "@/mocks/saju";
import type { SajuInfo } from "./store";

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const STEM_READ = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
export const BRANCH_READ = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

const STEM_EL: ElementKey[] = ["wood", "wood", "fire", "fire", "earth", "earth", "metal", "metal", "water", "water"];
const BRANCH_EL: ElementKey[] = ["water", "earth", "wood", "wood", "earth", "fire", "fire", "earth", "metal", "metal", "earth", "water"];
// 아랫칸의 본기(가장 큰 기운) 천간 — 십성 계산에 씀
const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

export type Cell = { hanja: string; read: string; element: ElementKey; tenGod: string; isMe: boolean };
export type Pillar = { key: "hour" | "day" | "month" | "year"; top: Cell; bottom: Cell } | null;

const ORDER: ElementKey[] = ["wood", "fire", "earth", "metal", "water"];

/** 일간(나)을 기준으로 십성 */
function tenGod(me: number, other: number): string {
  const a = ORDER.indexOf(STEM_EL[me]);
  const b = ORDER.indexOf(STEM_EL[other]);
  const same = me % 2 === other % 2;
  const rel = (b - a + 5) % 5; // 0 같음, 1 내가 낳음, 2 내가 누름, 3 나를 누름, 4 나를 낳음
  return [same ? "비견" : "겁재", same ? "식신" : "상관", same ? "편재" : "정재", same ? "편관" : "정관", same ? "편인" : "정인"][rel];
}

// 각 달(寅월부터)이 시작하는 양력 날짜 [월, 일]
const TERMS: [number, number][] = [
  [2, 4],
  [3, 6],
  [4, 5],
  [5, 6],
  [6, 6],
  [7, 7],
  [8, 8],
  [9, 8],
  [10, 8],
  [11, 7],
  [12, 7],
  [1, 6],
];

export function computePillars(s: Pick<SajuInfo, "year" | "month" | "day" | "time">) {
  const { year: y, month: m, day: d } = s;
  const md = m * 100 + d;
  // 해: 입춘(2월 4일) 전이면 전 해
  const sy = md < 204 ? y - 1 : y;
  const yStem = (((sy - 4) % 10) + 10) % 10;
  const yBranch = (((sy - 4) % 12) + 12) % 12;
  // 달: 寅월(0) ~ 丑월(11)
  let mi = 11;
  for (let i = 0; i < 11; i++) {
    const [tm, td] = TERMS[i];
    const [nm, nd] = TERMS[i + 1];
    const start = tm * 100 + td;
    const end = nm === 1 ? 1300 : nm * 100 + nd;
    if (md >= start && md < end) mi = i;
  }
  if (md < 106) mi = 10; // 1월 6일 전은 子월
  const mStem = (yStem * 2 + 2 + mi) % 10;
  const mBranch = (mi + 2) % 12;
  // 날: 1900-01-01 = 甲戌일
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / 86400000);
  const di = (((10 + days) % 60) + 60) % 60;
  const dStem = di % 10;
  const dBranch = di % 12;
  // 시: 23시부터 子시
  let hour: [number, number] | null = null;
  if (s.time) {
    const h = Number(s.time.split(":")[0]);
    const hb = Math.floor((h + 1) / 2) % 12;
    hour = [(dStem * 2 + hb) % 10, hb];
  }

  const cell = (stem: number | null, branch: number | null, isMe = false): Cell =>
    stem !== null
      ? { hanja: STEMS[stem], read: STEM_READ[stem], element: STEM_EL[stem], tenGod: isMe ? "나" : tenGod(dStem, stem), isMe }
      : { hanja: BRANCHES[branch!], read: BRANCH_READ[branch!], element: BRANCH_EL[branch!], tenGod: tenGod(dStem, BRANCH_MAIN_STEM[branch!]), isMe: false };
  const pillar = (key: "hour" | "day" | "month" | "year", st: number, br: number): Pillar => ({
    key,
    top: cell(st, null, key === "day"),
    bottom: cell(null, br),
  });

  return {
    hour: hour ? pillar("hour", hour[0], hour[1]) : null,
    day: pillar("day", dStem, dBranch)!,
    month: pillar("month", mStem, mBranch)!,
    year: pillar("year", yStem, yBranch)!,
    me: dStem,
  };
}

/** 오행 관계: 나(일간 오행) 기준 그룹 */
export function relationOf(me: ElementKey, other: ElementKey): "same" | "output" | "wealth" | "officer" | "resource" {
  const rel = (ORDER.indexOf(other) - ORDER.indexOf(me) + 5) % 5;
  return (["same", "output", "wealth", "officer", "resource"] as const)[rel];
}
