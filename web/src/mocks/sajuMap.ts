import type { EasyMap, ElementKey, Glyph, LuckColumn, TraditionalMap } from "@/lib/sajuMap";

// 사주 맵 임시 응답 (Figma 예시 문구 그대로)
// 백엔드 연동 시 fetchEasyMap / fetchTraditionalMap 안을 API 호출로 바꾸면 됨. 화면은 이 모양만 보고 그림

const g = (ko: string, hanja: string, element: ElementKey, yinYang: "양" | "음"): Glyph => ({ ko, hanja, element, yinYang });
const col = (label: string, stemGod: string, stem: Glyph, branch: Glyph, branchGod: string): LuckColumn => ({ label, stem, stemGod, branch, branchGod });

const EASY: EasyMap = {
  table: {
    columns: [
      { label: "태어난 시간", sub: "속마음·앞날", top: { element: "fire", ko: "병" }, bottom: { element: "metal", ko: "신" } },
      {
        label: "태어난 날",
        sub: "진짜 나",
        top: {
          element: "fire",
          ko: "병",
          detail: {
            title: "이 칸이 바로 ‘나’예요",
            sub: "태어난 날 · 윗칸 | 병(丙)",
            paragraphs: [
              ["사주에서 이 칸은 ‘나 자신’을 대표해요.\n태어난 날의 윗글자인 ‘병(丙)’을\n나를 읽는 기준으로 삼아요."],
              [
                "병은 ",
                "햇빛처럼 넓게 퍼지고 크게 타오르는 불",
                "이에요.\n그래서 좋아하는 일에 에너지를 쏟거나,\n사람들 앞에서 따뜻하게 이끌 때 강점이 드러날 수 있어요.",
              ],
              ["한마디로, 내 기본 기운은 ‘", "불", "’로 읽어요."],
            ],
          },
        },
        bottom: { element: "fire", ko: "오" },
      },
      { label: "태어난 달", sub: "사람들 속의 나", top: { element: "fire", ko: "정" }, bottom: { element: "wood", ko: "묘" } },
      { label: "태어난 해", sub: "나의 뿌리", top: { element: "wood", ko: "갑" }, bottom: { element: "metal", ko: "신" } },
    ],
    me: { column: 1, row: "top" },
  },
  energy: [
    {
      title: "나를 돕는 쪽",
      from: { glyph: "묘(卯)", element: "wood", caption: "태어난 날 아랫칸" },
      to: { glyph: "병(丙)", element: "fire", caption: "태어난 날 윗칸", me: true },
      text: "장작이 불을 살리듯,\n배운 것과 주변의 조언이 내 힘이 돼요.",
    },
    {
      title: "내가 힘을 쓰는 쪽",
      from: { glyph: "병(丙)", element: "fire", caption: "태어난 날 윗칸", me: true },
      to: { glyph: "신(申)", element: "metal", caption: "태어난 해 아랫칸" },
      text: "불에 달군 쇠로 도구를 만들듯,\n찾아온 기회를 내 손으로 성과로 바꿔요.",
    },
  ],
  flow: {
    decade: {
      label: "26세 구간",
      options: [
        { range: "16–25세" },
        {
          range: "26–35세",
          ganji: "경오(庚午)",
          title: "해본 일을 성과로 쌓는 때",
          body: "하고 싶은 일을 직접 해보고,\n작은 결과를 하나씩 쌓아가는 흐름이에요.",
        },
        { range: "36–45세" },
      ],
      current: 1,
    },
    year: {
      label: "2026년",
      hanja: "丙午",
      ko: "병오",
      element: "fire",
      title: "익숙한 일에 다시 힘이 실리는 해",
      body: "태어난 날과 글자가 같아요.\n다시 해보고 싶은 일 하나에 힘을 모아봐요.",
    },
    month: {
      label: "11월",
      hanja: "己亥",
      ko: "기해",
      element: "earth",
      title: "생각을 꺼내고 속도를 조절하는 달",
      body: "아이디어를 말이나 글로 꺼내보고,\n약속이나 기한은 한 번 더 확인해요.",
    },
  },
  life: {
    headline: "배운 걸\n직접 써보는 달",
    rows: [
      { label: "내 사주 표", tag: "묘(卯) → 병(丙)", text: "배운 걸 내 방식으로 써보는 편이에요." },
      { label: "11월 흐름", tag: "기해(己亥)", text: "생각을 글로 꺼내고, 해볼 날을 정해요." },
    ],
    todo: { title: "이번 달 해볼 일", body: "최근 배운 것 하나를 내 언어로 세 줄 적어보고,\n언제 써볼지 날짜를 정해봐요." },
  },
};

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

/** 쉬운 버전: ①·②·③ 대운 구간은 서버 계산, ③·④ 나머지는 아직 고정 예시 (AI 단계에서 서버로 옮김) */
export async function fetchEasyMap(): Promise<EasyMap> {
  const res = await fetch("/api/saju-map/easy", { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const { table, energy, decade } = await res.json();
  return { ...EASY, table, energy, flow: { ...EASY.flow, decade } };
}

/** 전통표 (실제로는 사주 정보를 보내고 받아 옴) */
export async function fetchTraditionalMap(): Promise<TraditionalMap> {
  await wait();
  return TRADITIONAL;
}
