// 12지신 띠 값과 이름
// 캐릭터 파일 경로(riv, 이미지)는 lib/characterAssets.ts 에서 띠 + 오행으로 만듦

export type Zodiac =
  | "rat"
  | "ox"
  | "tiger"
  | "rabbit"
  | "dragon"
  | "snake"
  | "horse"
  | "goat"
  | "monkey"
  | "rooster"
  | "dog"
  | "pig";

export const ZODIAC_LABEL: Record<Zodiac, string> = {
  rat: "쥐",
  ox: "소",
  tiger: "호랑이",
  rabbit: "토끼",
  dragon: "용",
  snake: "뱀",
  horse: "말",
  goat: "양",
  monkey: "원숭이",
  rooster: "닭",
  dog: "개",
  pig: "돼지",
};
