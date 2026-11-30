import type { EasyMap, ElementKey, Glyph, LuckColumn, TraditionalMap } from "@/lib/sajuMap";

// 사주 맵 응답. 쉬운 버전은 API, 전통표는 아직 임시 응답 (Figma 예시 문구 그대로)
// 전통표도 백엔드 연동 시 fetchTraditionalMap 안을 API 호출로 바꾸면 됨. 화면은 이 모양만 보고 그림

const g = (ko: string, hanja: string, element: ElementKey, yinYang: "양" | "음"): Glyph => ({ ko, hanja, element, yinYang });
const col = (label: string, stemGod: string, stem: Glyph, branch: Glyph, branchGod: string): LuckColumn => ({ label, stem, stemGod, branch, branchGod });

const TRADITIONAL: TraditionalMap = {
  table: {
    ilju: "병진일주 丙辰",
    iljuDesc: "태어난 날의 두 글자",
    pillars: [
      {
        name: "시주",
        stem: g("기", "己", "earth", "음"),
        stemGod: "상관",
        branch: g("해", "亥", "water", "음"),
        branchGod: "편관",
        hidden: "무, 갑, 임",
        twelve: "절",
        sinsal: "역마살",
      },
      {
        name: "일주",
        stem: g("병", "丙", "fire", "양"),
        stemGod: "비견",
        branch: g("진", "辰", "earth", "양"),
        branchGod: "식신",
        hidden: "을, 계, 무",
        twelve: "관대",
        sinsal: "천살",
      },
      {
        name: "월주",
        stem: g("을", "乙", "wood", "음"),
        stemGod: "정인",
        branch: g("유", "酉", "metal", "음"),
        branchGod: "정재",
        hidden: "경, 신",
        twelve: "사",
        sinsal: "장성살",
      },
      {
        name: "연주",
        stem: g("을", "乙", "wood", "음"),
        stemGod: "정인",
        branch: g("유", "酉", "metal", "음"),
        branchGod: "정재",
        hidden: "경, 신",
        twelve: "사",
        sinsal: "년살",
      },
    ],
    howTo: ["① 왼쪽부터 태어난 시각, 날, 달, 해예요.", "② 색 있는 윗칸은 천간, 아랫칸은 지지예요.", "③ 일주의 위 ‘병’과 아래 ‘진’을 합쳐 병진일주예요."],
  },
  roles: {
    title: "‘을’과 ‘유’는 무슨 뜻일까?",
    chain: [
      { ko: "을", element: "wood", label: "을 | 나무" },
      { ko: "병", element: "fire", label: "병 | 불" },
      { ko: "유", element: "metal", label: "유 | 쇠" },
    ],
    cards: [
      { title: "을 → 정인", body: "나무가 불을 살리듯, ‘을’은 ‘병’을 도와요." },
      { title: "유 → 정재", body: "‘병’과 ‘유’는 불이 쇠를 녹이는 관계예요." },
      { title: "진 속의 글자(지장간)", body: "‘진’ 안에 든 글자는 을, 계, 무예요." },
    ],
  },
  relations: {
    title: "표에 두 번 나온 ‘유’",
    card: { title: "‘유’는 이렇게 읽어요", body: "‘진’과 ‘유’는 한 짝이에요(육합).\n달과 해에 같은 ‘유’가 나와요(자형)." },
    sinsal: {
      title: "신살과 길성",
      desc: "천을귀인은 도움을 뜻해요.",
      rows: [
        { pillar: "시주", text: "천을귀인, 역마살, 천문성, 귀문관살" },
        { pillar: "일주", text: "화개살과 귀문관살" },
        { pillar: "월주", text: "천을귀인, 태극귀인, 도화살" },
        { pillar: "연주", text: "천을귀인, 태극귀인, 도화살" },
      ],
    },
    palaces: {
      title: "삶의 네 시기(궁성)",
      items: [
        { pillar: "시주", name: "말년운", desc: "자녀와 결실" },
        { pillar: "일주", name: "중년운", desc: "자아와 배우자" },
        { pillar: "월주", name: "청년운", desc: "부모와 사회" },
        { pillar: "연주", name: "초년운", desc: "조상과 환경" },
      ],
      highlight: 1,
    },
  },
  balance: {
    title: "내 사주에 많은 기운",
    elements: {
      title: "다섯 기운(오행)",
      center: "나무, 흙, 쇠",
      centerSub: "각 25%",
      items: [
        { label: "나무(목)", element: "wood", percent: 25 },
        { label: "불(화)", element: "fire", percent: 12.5 },
        { label: "흙(토)", element: "earth", percent: 25 },
        { label: "쇠(금)", element: "metal", percent: 25 },
        { label: "물(수)", element: "water", percent: 12.5 },
      ],
    },
    gods: {
      title: "나와의 관계(십성)",
      center: "정인과 정재",
      centerSub: "각 28.6%",
      items: [
        { label: "정인", percent: 28.6 },
        { label: "정재", percent: 28.6 },
        { label: "상관", percent: 14.3 },
        { label: "식신", percent: 14.3 },
        { label: "편관", percent: 14.3 },
      ],
    },
    cards: [
      { title: "나무, 흙, 쇠가 같은 비율이에요", body: "사주표의 여덟 글자 중 각각 두 글자라 25%씩이에요." },
      { title: "같은 비율이어도 계절을 봐요", body: "가을에 태어나서 쇠 기운을 조금 더 눈여겨봐요." },
    ],
  },
  decades: {
    title: "10년의 흐름",
    label: "대운",
    note: "옆으로 밀면 93세까지 볼 수 있어요",
    columns: [
      col("3세", "비견", g("병", "丙", "fire", "양"), g("술", "戌", "earth", "양"), "식신"),
      col("13세", "겁재", g("정", "丁", "fire", "음"), g("해", "亥", "water", "음"), "편관"),
      col("23세", "식신", g("무", "戊", "earth", "양"), g("자", "子", "water", "양"), "정관"),
      col("33세", "상관", g("기", "己", "earth", "음"), g("축", "丑", "earth", "음"), "상관"),
      col("43세", "편재", g("경", "庚", "metal", "양"), g("인", "寅", "wood", "양"), "편인"),
      col("53세", "정재", g("신", "辛", "metal", "음"), g("묘", "卯", "wood", "음"), "정인"),
    ],
    current: 1,
    card: {
      title: "두 칸에 같은 ‘해’가 있어요",
      body: "13세 칸은 ‘정해’, 태어난 시각 칸은 ‘기해’예요.\n두 칸의 아랫글자가 모두 ‘해(亥)’예요.\n\n‘해’는 물 기운을 뜻해요. 13세부터 10년 동안\n원래 사주에 있던 물 기운이 다시 나타난다고 봐요.",
    },
  },
  yearsMonths: {
    title: "해와 달의 흐름",
    years: {
      label: "한 해(세운)",
      note: "태어난 날에도 ‘병’이 있어요.",
      columns: [
        col("2024년", "편인", g("갑", "甲", "wood", "양"), g("진", "辰", "earth", "양"), "식신"),
        col("2025년", "정인", g("을", "乙", "wood", "음"), g("사", "巳", "fire", "음"), "비견"),
        col("2026년", "비견", g("병", "丙", "fire", "양"), g("오", "午", "fire", "양"), "겁재"),
        col("2027년", "겁재", g("정", "丁", "fire", "음"), g("미", "未", "earth", "음"), "상관"),
        col("2028년", "식신", g("무", "戊", "earth", "양"), g("신", "申", "metal", "양"), "편재"),
      ],
      current: 2,
    },
    months: {
      label: "한 달(월운)",
      note: "태어난 시각에도 ‘기해’가 있어요.",
      columns: [
        col("12월", "편재", g("경", "庚", "metal", "양"), g("자", "子", "water", "양"), "정관"),
        col("11월", "상관", g("기", "己", "earth", "음"), g("해", "亥", "water", "음"), "편관"),
        col("10월", "식신", g("무", "戊", "earth", "양"), g("술", "戌", "earth", "양"), "식신"),
        col("9월", "겁재", g("정", "丁", "fire", "음"), g("유", "酉", "metal", "음"), "정재"),
        col("8월", "비견", g("병", "丙", "fire", "양"), g("신", "申", "metal", "양"), "편재"),
      ],
      current: 1,
    },
  },
};

const wait = () => new Promise((r) => setTimeout(r, 900));

/** 쉬운 버전: 서버가 다 만들어 줌 (api/saju-map/easy) */
export async function fetchEasyMap(): Promise<EasyMap> {
  const res = await fetch("/api/saju-map/easy", { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** 전통표 (실제로는 사주 정보를 보내고 받아 옴) */
export async function fetchTraditionalMap(): Promise<TraditionalMap> {
  await wait();
  return TRADITIONAL;
}

/** 03-H 보기 방식 저장. 화면 이동을 막지 않으려고 결과는 기다리지 않음 (실패하면 다음에 03-H가 다시 나올 뿐) */
export function saveMapView(view: "easy" | "table") {
  fetch("/api/saju-map/view", { method: "PUT", body: JSON.stringify({ view }), keepalive: true }).catch(() => {});
}
