import type { Zodiac } from "@/lib/characters";

// 사주 계산 · 운세 임시 데이터 (와이어프레임 예시 문구)
// 백엔드 연동 시 API 응답으로 교체

const ZODIAC_ORDER: Zodiac[] = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"];

/** 임시: 태어난 해로 띠 계산 (실제로는 백엔드 사주 계산 결과 사용) */
export function zodiacFromYear(year: number): Zodiac {
  return ZODIAC_ORDER[(((year - 4) % 12) + 12) % 12];
}

export type ElementKey = "fire" | "wood" | "metal" | "earth" | "water";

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
export type Level = "many" | "enough" | "empty";

export const ELEMENTS: Record<
  ElementKey,
  { name: string; hanja: string; power: string; keyword: string; short: string; meaning: string; color: string; image: string; bar: string }
> = {
  fire: {
    name: "불",
    hanja: "화",
    power: "표현하는 힘",
    keyword: "표현",
    short: "표현",
    meaning: "생각과 마음을 밖으로 꺼내 보여 줘요.",
    color: "#f47c7c",
    image: "/images/elements/fire.webp",
    bar: "bg-[#f4a0a0]",
  },
  wood: {
    name: "나무",
    hanja: "목",
    power: "시작하는 힘",
    keyword: "시작",
    short: "시작",
    meaning: "새로운 일을 시작하고 자라게 해 줘요.",
    color: "#6cc58a",
    image: "/images/elements/wood.webp",
    bar: "bg-[#8fd6a5]",
  },
  metal: {
    name: "쇠",
    hanja: "금",
    power: "정리하는 힘",
    keyword: "정리",
    short: "정리",
    meaning: "흩어진 것을 깔끔하게 정리해 줘요.",
    color: "#9fb0c6",
    image: "/images/elements/metal.webp",
    bar: "bg-[#b8c4d4]",
  },
  earth: {
    name: "흙",
    hanja: "토",
    power: "버티는 힘",
    keyword: "안정",
    short: "버팀",
    meaning: "흔들릴 때 중심을 잡고 버티게 해 줘요.",
    color: "#e7c062",
    image: "/images/elements/earth.webp",
    bar: "bg-[#f0d48a]",
  },
  water: {
    name: "물",
    hanja: "수",
    power: "쉬어 가는 힘",
    keyword: "회복",
    short: "쉼",
    meaning: "잠깐 멈추고 숨 고르는 시간이 되어 줘요.",
    color: "#7fb2e8",
    image: "/images/elements/water.webp",
    bar: "bg-[#a9c9f0]",
  },
};

/** 태어난 날의 기운별 카드 (기운 카드 버전) */
export const DAY_ELEMENT_CARD: Record<ElementKey, { title: string; desc: string; short: string; tags: string[]; border: string; chip: string }> = {
  fire: {
    title: "한낮의 태양 같은 사람",
    desc: "어디서든 분위기를 밝히고,\n마음을 숨기지 않는 편이에요",
    short: "솔직하고, 있는 곳을 환하게 밝혀요.",
    tags: ["따뜻함", "솔직함", "추진력"],
    border: "from-[#ffb199] to-[#ffd27a]",
    chip: "bg-[#fff0ec] text-[#e5574b]",
  },
  wood: {
    title: "큰 나무 같은 사람",
    desc: "한번 정한 방향으로\n곧게 자라 가는 편이에요",
    short: "곧게 자라며, 새로운 일을 먼저 시작해요.",
    tags: ["성장", "시작", "호기심"],
    border: "from-[#9be0a8] to-[#d9f2a0]",
    chip: "bg-[#ecf8ee] text-[#3c9a57]",
  },
  metal: {
    title: "반짝이는 보석 같은 사람",
    desc: "기준이 분명하고,\n일을 깔끔하게 정리하는 편이에요",
    short: "기준이 분명하고, 일을 깔끔하게 정리해요.",
    tags: ["정리", "원칙", "결단력"],
    border: "from-[#c3cbe0] to-[#e3e7f1]",
    chip: "bg-[#eef1f6] text-[#5b6a82]",
  },
  earth: {
    title: "듬직한 큰 산 같은 사람",
    desc: "쉽게 흔들리지 않고,\n곁을 든든하게 받쳐 주는 편이에요",
    short: "쉽게 흔들리지 않고, 곁을 든든하게 받쳐 줘요.",
    tags: ["든든함", "꾸준함", "믿음"],
    border: "from-[#f3c15c] to-[#f8e3a4]",
    chip: "bg-[#fdf5e0] text-[#b4831c]",
  },
  water: {
    title: "넓은 바다 같은 사람",
    desc: "생각이 깊고,\n쉬어 가며 흐름을 읽는 편이에요",
    short: "생각이 깊고, 흐름을 읽으며 쉬어 가요.",
    tags: ["깊이", "유연함", "차분함"],
    border: "from-[#8ec5f5] to-[#c8e2fb]",
    chip: "bg-[#eaf3fd] text-[#3e7fc9]",
  },
};

/** 나의 사주 맵 (09-A) 예시 */
export const mockSajuMap = {
  dayElement: "fire" as ElementKey,
  usage: [
    { icon: "✨", label: "빛날 때", text: "생각을 말로 꺼낼 때" },
    { icon: "🌙", label: "지칠 때", text: "일을 한꺼번에 벌일 때" },
    { icon: "🌱", label: "채우기", text: "하루 10분 쉬어 가기" },
  ],
  elements: [
    { key: "fire", level: "many", value: 1 },
    { key: "wood", level: "enough", value: 0.5 },
    { key: "metal", level: "enough", value: 0.5 },
    { key: "earth", level: "empty", value: 0 },
    { key: "water", level: "empty", value: 0 },
  ] as { key: ElementKey; level: Level; value: number }[],
  elementSummary: "불 기운이 가장 많고, 흙·물은 비어 있어요",
  scenes: [
    {
      pillar: "태어난 날 · 진짜 나",
      title: "한여름 정오의 태양",
      text: "가장 밝을 때 태어난 해처럼, 감정과 생각을 숨기지 않고 솔직하게 꺼내요.",
      image: "/images/backgrounds/scene-1.webp",
    },
    {
      pillar: "태어난 달 · 사람들 속의 나",
      title: "봄 풀밭을 밝히는 촛불",
      text: "무리 안에서 조용히 분위기를 데우는 역할을 자주 맡아요.",
      image: "/images/backgrounds/scene-2.webp",
    },
    {
      pillar: "태어난 해 · 나를 키운 뿌리",
      title: "바위 위에 뿌리내린 큰 나무",
      text: "쉽지 않은 환경에서도 곧게 자라는 힘을 물려받았어요.",
      image: "/images/backgrounds/scene-3.webp",
    },
    {
      pillar: "태어난 시 · 속마음과 앞날",
      title: "바위산 위로 뜨는 해",
      text: "시작한 일은 눈에 보이는 결과로 남기고 싶어 해요.",
      image: "/images/backgrounds/scene-4.webp",
    },
  ],
};

/**
 * 임시: 사주 계산 요청 (실제로는 POST /api/saju)
 * 인터넷이 끊겨 있으면 실패로 돌려줘서 "결과를 불러오지 못했어요" 화면을 확인할 수 있음
 */
export function requestSaju(saju: { year: number }): Promise<{ zodiac: Zodiac; element: ElementKey }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (typeof navigator !== "undefined" && !navigator.onLine) reject(new Error("offline"));
      else resolve(characterFromSaju(saju));
    }, 400);
  });
}
