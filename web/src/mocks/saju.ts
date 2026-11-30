import type { Zodiac } from "@/lib/characters";
import type { ElementKey } from "@/lib/sajuMap";

// 사주 계산 임시 함수 (캐릭터 띠·오행 정하기)
// 백엔드 연동 시 API 응답으로 교체 · 사주 맵 내용은 mocks/sajuMap.ts

const ZODIAC_ORDER: Zodiac[] = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"];

/** 임시: 태어난 해로 띠 계산 (실제로는 백엔드 사주 계산 결과 사용) */
export function zodiacFromYear(year: number): Zodiac {
  return ZODIAC_ORDER[(((year - 4) % 12) + 12) % 12];
}

// 태어난 해의 천간 순서대로 오행 (갑을=나무, 병정=불, 무기=흙, 경신=쇠, 임계=물)
const STEM_ELEMENT: ElementKey[] = ["wood", "wood", "fire", "fire", "earth", "earth", "metal", "metal", "water", "water"];

/** 임시: 태어난 해로 오행 계산 (실제로는 백엔드 사주 계산 결과 사용) */
export function elementFromYear(year: number): ElementKey {
  return STEM_ELEMENT[(((year - 4) % 10) + 10) % 10];
}

/**
 * 임시: 사주로 캐릭터(띠 + 오행) 정하기
 * 백엔드가 생기면 사주 API 응답의 { zodiac, element } 로 바꾸면 됨
 * 예: 2006년생 → 병술년 → { zodiac: "dog", element: "fire" } → /rive/fire/dog.riv
 */
export function characterFromSaju(saju: { year: number }): { zodiac: Zodiac; element: ElementKey } {
  return { zodiac: zodiacFromYear(saju.year), element: elementFromYear(saju.year) };
}
