import { calculateFourPillars, getEarthlyBranchElement, getHeavenlyStemElement, isValidSolarDate, lunarToSolar } from "manseryeok";
import type { EarthlyBranch, FiveElement } from "manseryeok";
import { ALL_PLACES } from "../cities"; // 상대 경로: saju.check.ts 를 jiti로 바로 돌리려고
import type { Zodiac } from "@/lib/characters";
import type { ElementKey } from "@/lib/sajuMap";

// F-01 사주 계산 (서버 전용). 결과는 saju.result 에 저장해 F-02·F-03·F-10·F-11 이 다시 씀

export type SajuInput = {
  year: number;
  month: number;
  day: number;
  calendar: "solar" | "lunar";
  leapMonth: boolean;
  time: string | null; // "HH:MM", 모르면 null
  birthPlace: string | null; // ALL_PLACES 중 하나, null 이면 서울 경도
  gender: "female" | "male";
};

export type SajuResult = {
  pillars: { year: string; month: string; day: string; hour: string | null };
  elements: Record<ElementKey, number>;
  dayElement: ElementKey;
  character: { zodiac: Zodiac; element: ElementKey };
};

const ELEMENT_KEY: Record<FiveElement, ElementKey> = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" };

const ZODIAC: Record<EarthlyBranch, Zodiac> = {
  자: "rat", 축: "ox", 인: "tiger", 묘: "rabbit", 진: "dragon", 사: "snake",
  오: "horse", 미: "goat", 신: "monkey", 유: "rooster", 술: "dog", 해: "pig",
};

// ponytail: 시·도 대표 경도만 씀 (같은 도 안에서 최대 ±1° ≈ ±4분 차이). 시·군 경계에 걸린 출생 시각이 문제 되면 시·군별 경도표로 바꿈
const LONGITUDE: Record<string, number> = {
  서울특별시: 126.978, 부산광역시: 129.075, 대구광역시: 128.601, 인천광역시: 126.705, 광주광역시: 126.851,
  대전광역시: 127.385, 울산광역시: 129.311, 세종특별자치시: 127.289, 경기도: 127.009, 강원특별자치도: 127.73,
  충청북도: 127.491, 충청남도: 126.673, 전북특별자치도: 127.108, 전라남도: 126.463, 경상북도: 128.505,
  경상남도: 128.692, 제주특별자치도: 126.498,
};

const int = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** 요청 본문 검사. 틀리면 RangeError (→ 400) */
export function parseSajuInput(body: unknown): SajuInput {
  const b = (body ?? {}) as Record<string, unknown>;
  const bad = (what: string): never => {
    throw new RangeError(what);
  };
  const thisYear = Number(today().slice(0, 4));
  if (!int(b.year, 1900, thisYear) || !int(b.month, 1, 12) || !int(b.day, 1, 31)) bad("생년월일");
  if (b.calendar !== "solar" && b.calendar !== "lunar") bad("양력·음력");
  if (b.gender !== "female" && b.gender !== "male") bad("성별");
  if (b.time !== null && !(typeof b.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(b.time))) bad("태어난 시간");
  if (b.birthPlace != null && !ALL_PLACES.includes(b.birthPlace as string)) bad("태어난 곳");
  const input = {
    year: b.year, month: b.month, day: b.day, calendar: b.calendar,
    leapMonth: b.calendar === "lunar" && b.leapMonth === true,
    time: b.time ?? null, birthPlace: b.birthPlace ?? null, gender: b.gender,
  } as SajuInput;

  // 실제 있는 날짜인지, 오늘 이후가 아닌지 (음력은 양력으로 바꿔서 봄)
  let solar: { year: number; month: number; day: number };
  if (input.calendar === "solar") {
    if (!isValidSolarDate(input.year, input.month, input.day)) bad("없는 날짜");
    solar = input;
  } else {
    try {
      solar = lunarToSolar(input.year, input.month, input.day, input.leapMonth);
    } catch {
      return bad("없는 음력 날짜");
    }
  }
  const ymd = `${solar.year}-${String(solar.month).padStart(2, "0")}-${String(solar.day).padStart(2, "0")}`;
  if (ymd > today()) bad("오늘 이후 날짜");
  return input;
}

/** saju 테이블 한 줄 → 계산 입력 */
export function sajuInputOf(row: {
  birth_year: number; birth_month: number; birth_day: number; calendar: "solar" | "lunar"; leap_month: boolean;
  birth_time: string | null; birth_place: string | null; gender: "female" | "male";
}): SajuInput {
  return {
    year: row.birth_year,
    month: row.birth_month,
    day: row.birth_day,
    calendar: row.calendar,
    leapMonth: row.leap_month,
    time: row.birth_time?.slice(0, 5) ?? null, // DB는 "HH:MM:SS"
    birthPlace: row.birth_place,
    gender: row.gender,
  };
}

/** 오늘 날짜 (한국 기준) YYYY-MM-DD */
export function today() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

/** manseryeok 원본 결과 (대운 luckPillars 포함). 시간 모름은 정오로 계산 */
export function fourPillarsOf(input: SajuInput) {
  const [hour, minute] = (input.time ?? "12:00").split(":").map(Number);
  const province = input.birthPlace?.split(" ")[0] ?? "서울특별시";
  return calculateFourPillars({
    year: input.year,
    month: input.month,
    day: input.day,
    hour,
    minute,
    isLunar: input.calendar === "lunar",
    isLeapMonth: input.leapMonth,
    trueSolarTime: { longitude: LONGITUDE[province], applyEquationOfTime: false, applyHistoricalDst: true },
    dayBoundary: "jasi",
    gender: input.gender,
  });
}

export function calculateSaju(input: SajuInput): SajuResult {
  const p = fourPillarsOf(input); // 시간 모름 → 정오로 계산 후 시주 비움

  const known = input.time !== null;
  const pillars = known ? [p.year, p.month, p.day, p.hour] : [p.year, p.month, p.day];
  const elements: Record<ElementKey, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const x of pillars) {
    elements[ELEMENT_KEY[getHeavenlyStemElement(x.heavenlyStem)]]++;
    elements[ELEMENT_KEY[getEarthlyBranchElement(x.earthlyBranch)]]++;
  }

  const s = p.toObject();
  const dayElement = ELEMENT_KEY[getHeavenlyStemElement(p.day.heavenlyStem)];
  return {
    pillars: { year: s.year, month: s.month, day: s.day, hour: known ? s.hour : null },
    elements,
    dayElement,
    character: characterOf(s.day, dayElement),
  };
}

/** 캐릭터 = 일주: 일지 동물 + 일간 오행. dayPillar 는 "무오" 같은 일주 두 글자 */
export function characterOf(dayPillar: string, dayElement: ElementKey): SajuResult["character"] {
  return { zodiac: ZODIAC[dayPillar[1] as EarthlyBranch], element: dayElement };
}
