import { calculateFourPillars, getHeavenlyStemElement, getTenGod } from "manseryeok";
import type { HeavenlyStem, TenGod } from "manseryeok";
import type { ElementKey } from "@/lib/sajuMap";
import type { TalismanId } from "@/mocks/talisman";

// F-18 오늘의 부적: 오늘 날짜(한국) → 일진 → 내 일간 × 오늘 천간 = 십성 → 후보 부적 3개 중 가장 오래 안 나온 것 (피그마 「부적 확정」 14종)
// 십성은 10일마다 돌아서 십성 하나에 부적 하나면 열흘마다 같은 순서가 됨 → 후보를 3개로 두고 최근 기록으로 고름
// 합격 기원·새 출발·화해·위로도 십성으로만 고름. 최근 메모·대화 주제로 바꾸는 단계는 없음
// (옛 부적 페이지의 제안 규칙, 「전체화면」에 동의·끄기 화면이 없음)

const ELEMENT_KEY = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" } as const;

// 십성별 후보 (뜻이 맞는 것끼리, 첫 번째가 기본). 14종이 2~3번씩 들어감
const POOL: Record<TenGod, [TalismanId, TalismanId, TalismanId]> = {
  비견: ["fresh", "growth", "health"],
  겁재: ["growth", "reconcile", "pass"],
  식신: ["happy", "health", "relation"],
  상관: ["wish", "dream", "reconcile"],
  편재: ["jackpot", "wish", "happy"],
  정재: ["money", "focus", "jackpot"],
  편관: ["calm", "comfort", "pass"],
  정관: ["focus", "pass", "money"],
  편인: ["health", "dream", "calm"],
  정인: ["relation", "comfort", "fresh"],
};

export type TodayTalisman = {
  date: string; // YYYY-MM-DD
  iljin: string; // 일진, 예: "임오"
  tenGod: TenGod; // 화면 비노출
  talisman: TalismanId;
  myElement: ElementKey;
  todayElement: ElementKey;
};

/** dayPillar: 내 일주 두 글자 (saju.result.pillars.day), date: 한국 날짜 YYYY-MM-DD, recent: 지난 부적 (최근 것부터) */
export function talismanFor(dayPillar: string, date: string, recent: readonly string[] = []): TodayTalisman {
  const [year, month, day] = date.split("-").map(Number);
  // 정오로 계산해 자정 경계에 걸리지 않게 함
  const p = calculateFourPillars({ year, month, day, hour: 12, minute: 0 });
  const myStem = dayPillar[0] as HeavenlyStem;
  const tenGod = getTenGod(myStem, p.day.heavenlyStem);
  // 후보 중 가장 오래전에 나온 것 (안 나온 건 가장 오래된 것으로 침, 같으면 앞 순서)
  const age = (id: TalismanId) => (recent.includes(id) ? recent.indexOf(id) : Infinity);
  const talisman = POOL[tenGod].reduce((a, b) => (age(b) > age(a) ? b : a));
  return {
    date,
    iljin: p.toObject().day,
    tenGod,
    talisman,
    myElement: ELEMENT_KEY[getHeavenlyStemElement(myStem)],
    todayElement: ELEMENT_KEY[getHeavenlyStemElement(p.day.heavenlyStem)],
  };
}
