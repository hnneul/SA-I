import { calculateFourPillars, getHeavenlyStemElement, getTenGod } from "manseryeok";
import type { EarthlyBranch, HeavenlyStem, TenGod } from "manseryeok";
import type { ElementKey } from "@/lib/sajuMap";
import type { TalismanId } from "@/mocks/talisman";

// F-18 오늘의 부적: 오늘 날짜(한국) → 일진 → 내 일간 × 오늘 천간 = 십성 → 기본 부적
// ponytail: 상황 부적 4종은 빠짐 (MVP 여부 회의 필요, 최근 주제 분류에 AI 필요). 넣을 때 여기서 십성 + 주제로 교체

const ELEMENT_KEY = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" } as const;

// 식신·편인은 오늘의 지지로 나눔: 자축인묘진사 / 오미신유술해
const FIRST_HALF: EarthlyBranch[] = ["자", "축", "인", "묘", "진", "사"];

const BASIC: Record<TenGod, TalismanId | [TalismanId, TalismanId]> = {
  비견: "confidence",
  겁재: "growth",
  식신: ["happy", "luck"],
  상관: "wish",
  편재: "jackpot",
  정재: "money",
  편관: "calm",
  정관: "focus",
  편인: ["health", "dream"],
  정인: "relation",
};

export type TodayTalisman = {
  date: string; // YYYY-MM-DD
  iljin: string; // 일진, 예: "임오"
  tenGod: TenGod; // 화면 비노출
  talisman: TalismanId;
  myElement: ElementKey;
  todayElement: ElementKey;
};

/** dayPillar: 내 일주 두 글자 (saju.result.pillars.day), date: 한국 날짜 YYYY-MM-DD */
export function talismanFor(dayPillar: string, date: string): TodayTalisman {
  const [year, month, day] = date.split("-").map(Number);
  // 정오로 계산해 자정 경계에 걸리지 않게 함
  const p = calculateFourPillars({ year, month, day, hour: 12, minute: 0 });
  const myStem = dayPillar[0] as HeavenlyStem;
  const tenGod = getTenGod(myStem, p.day.heavenlyStem);
  const pick = BASIC[tenGod];
  return {
    date,
    iljin: p.toObject().day,
    tenGod,
    talisman: typeof pick === "string" ? pick : pick[FIRST_HALF.includes(p.day.earthlyBranch) ? 0 : 1],
    myElement: ELEMENT_KEY[getHeavenlyStemElement(myStem)],
    todayElement: ELEMENT_KEY[getHeavenlyStemElement(p.day.heavenlyStem)],
  };
}
