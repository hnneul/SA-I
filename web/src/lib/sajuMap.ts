// 사주 맵 화면에 띄우는 내용 (백엔드 응답 모양)
// 프론트는 계산하지 않고, 백엔드가 보내 준 글자·문구를 그대로 화면에 그림
// 쉬운 버전 4장 · 전통표 3개 탭 (Figma 사주맵 1754:18346)

export type ElementKey = "wood" | "fire" | "earth" | "metal" | "water";

/** 한 글자 (예: 병丙 · 불 · 양) */
export type Glyph = { ko: string; hanja: string; element: ElementKey; yinYang: "양" | "음" };

/** 강조할 부분이 있는 문장: [일반, 강조, 일반, ...] 순서로 번갈아 */
export type RichText = string[];

// ───────── 쉬운 버전 ─────────

export type EasyCell = {
  /** null: 시간 모름으로 비운 칸 (회색 "?", 누를 수 없음) */
  element: ElementKey | null;
  ko: string;
  /** 누르면 아래에서 올라오는 설명 (없으면 누를 수 없음) */
  detail?: { title: string; sub: string; paragraphs: RichText[] };
  reading?: { title: string; body: string; caution?: string };
};

export type EasyMap = {
  /** ① 내 사주 표: 왼쪽부터 태어난 시간·날·달·해 */
  table: {
    headline?: string;
    summary?: { title: string; body: string };
    columns: { label: string; sub: string; top: EasyCell; bottom: EasyCell }[];
    /** "나" 표시가 붙는 칸 (보통 태어난 날 윗칸) */
    me: { column: number; row: "top" | "bottom" };
    /** 표 아래 한 줄 (시간 모름일 때) */
    note?: string;
  };
  /** ② 내 사주 속 기운 (빈 배열이면 ② 건너뜀) */
  energy: {
    title: string;
    from: { glyph: string; element: ElementKey; caption: string; me?: boolean };
    to: { glyph: string; element: ElementKey; caption: string; me?: boolean };
    text: string;
  }[];
  /** ③ 시기별 흐름 */
  flow: {
    decade: { label: string; options: { range: string; ganji?: string; title?: string; body?: string; element?: ElementKey }[]; current: number };
    year: { label: string; hanja: string; ko: string; element: ElementKey; title: string; body: string };
    month: { label: string; hanja: string; ko: string; element: ElementKey; title: string; body: string };
  };
  /** ④ 생활 속의 내 사주 */
  life: {
    headline: string;
    rows: { label: string; tag: string; text: string }[];
    todo: { title: string; body: string };
  };
};

// ───────── 전통표 ─────────

export type TraditionalPillar = {
  /** 시주·일주·월주·연주 */
  name: string;
  /** null: 시간 모름으로 비운 칸 (회색 "?") */
  stem: Glyph | null;
  stemGod: string;
  branch: Glyph | null;
  branchGod: string;
  hidden: string;
  twelve: string;
  sinsal: string;
};

export type LuckColumn = { label: string; stem: Glyph; stemGod: string; branch: Glyph; branchGod: string };

export type TraditionalMap = {
  reading?: TraditionalReading;
  /** ① 내 사주 표 */
  table: { ilju: string; iljuDesc: string; pillars: TraditionalPillar[]; howTo: string[] };
  /** ② 글자의 역할 */
  roles: {
    title: string;
    chain: { ko: string; element: ElementKey; label: string }[];
    cards: { title: string; body: string }[];
  };
  /** ③ 글자 사이 관계 */
  relations: {
    title: string;
    card: { title: string; body: string };
    sinsal: { title: string; desc: string; rows: { pillar: string; text: string }[] };
    palaces: { title: string; items: { pillar: string; name: string; desc: string }[]; highlight: number };
  };
  /** ④ 내 사주에 많은 기운 */
  balance: {
    title: string;
    elements: { title: string; center: string; centerSub: string; items: { label: string; element: ElementKey; percent: number }[] };
    gods: { title: string; center: string; centerSub: string; items: { label: string; percent: number }[] };
    cards: { title: string; body: string }[];
  };
  /** ⑤ 10년의 흐름 */
  decades: { title: string; label: string; note: string; columns: LuckColumn[]; current: number; card: { title: string; body: string } };
  /** ⑥ 해와 달의 흐름 */
  yearsMonths: {
    title: string;
    years: { label: string; note: string; columns: LuckColumn[]; current: number };
    months: { label: string; note: string; columns: LuckColumn[]; current: number };
  };
};

export type MapSelection = { column: number; row: "stem" | "branch" };
export type MapExplanation = {
  heading?: string;
  label: string;
  title: string;
  body: string;
  question: string;
  highlights: MapSelection[];
  chat?: { title: string; summary: string };
};
export type RelationReading = MapExplanation & { id: string; tab: string; heading: string };
export type PeriodReading = MapExplanation & {
  id: string;
  label: string;
  heading: string;
  pillar: LuckColumn;
  natalColumn: number;
  matched: ("stem" | "branch")[];
};
export type TraditionalReading = {
  glyphs: Record<string, MapExplanation>;
  items: Record<string, MapExplanation>;
  relations: RelationReading[];
  periods: { decade: PeriodReading[]; year: PeriodReading[]; month: PeriodReading[] };
  current: { decade: number; year: number; month: number };
};

export type MapChatContext = { title: string; summary: string; question: string; source: string };

// ───────── 화면 색 (오행별) ─────────

export const ELEMENT_STYLE: Record<ElementKey, { name: string; hanja: string; bg: string; text: string; chart: string; icon: string }> = {
  wood: { name: "나무", hanja: "목", bg: "bg-[#e3f5e8]", text: "text-[#2b7a4b]", chart: "#2ec98c", icon: "/images/saju-map/wood.png" },
  fire: { name: "불", hanja: "화", bg: "bg-[#fce8e3]", text: "text-[#c2453a]", chart: "#f2867a", icon: "/images/saju-map/fire.png" },
  earth: { name: "흙", hanja: "토", bg: "bg-[#fdf0cf]", text: "text-[#8a6516]", chart: "#fcc96b", icon: "/images/saju-map/earth.png" },
  metal: { name: "쇠", hanja: "금", bg: "bg-[#ebf0f7]", text: "text-[#4b5d70]", chart: "#a9bfcb", icon: "/images/saju-map/metal.png" },
  water: { name: "물", hanja: "수", bg: "bg-[#e0ecfb]", text: "text-[#2f62a8]", chart: "#7ea7ef", icon: "/images/elements/water.webp" },
};
