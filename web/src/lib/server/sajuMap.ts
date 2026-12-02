import {
  EARTHLY_BRANCHES,
  lunarToSolar,
  EARTHLY_BRANCHES_HANJA,
  HEAVENLY_STEMS,
  HEAVENLY_STEMS_HANJA,
  getBranchTenGod,
  getEarthlyBranchElement,
  getHeavenlyStemElement,
  getTenGod,
} from "manseryeok";
import type { EarthlyBranch, FiveElement, HeavenlyStem, TenGod } from "manseryeok";
import type { EasyCell, EasyMap, ElementKey } from "@/lib/sajuMap";
import { fourPillarsOf, type SajuInput, type SajuResult } from "./saju";

// F-11 사주 맵 쉬운 버전 01 내 사주 표 · 02 내 사주 속 기운 · 03 대운 구간 (서버 전용)
// 템플릿이라 저장하지 않고 열 때마다 계산 (문구를 고치면 바로 반영). 02 규칙: docs/saju-map-relations.md

export const KEY: Record<FiveElement, ElementKey> = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" };
export const NAME: Record<ElementKey, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };

type Pos = "hour" | "day" | "month" | "year";
type Row = "stem" | "branch";
type Slot = `${Pos}.${Row}`;

/** 화면 왼쪽부터 시간·날·달·해 (열 번호 = 02 거리 계산의 열 번호) */
const COLUMNS: { pos: Pos; label: string; sub: string }[] = [
  { pos: "hour", label: "태어난 시간", sub: "속마음·앞날" },
  { pos: "day", label: "태어난 날", sub: "진짜 나" },
  { pos: "month", label: "태어난 달", sub: "사람들 속의 나" },
  { pos: "year", label: "태어난 해", sub: "나의 뿌리" },
];
const ROW_NAME: Record<Row, string> = { stem: "윗칸", branch: "아랫칸" };

// 01 칸 위치 뜻 (「나」 칸은 일간 템플릿을 씀)
const SLOT_MEANING: Record<Exclude<Slot, "day.stem">, string> = {
  "hour.stem": "태어난 시간 윗칸은 앞으로 펼치고 싶은 계획과 꿈을 보여 줘요",
  "hour.branch": "태어난 시간 아랫칸은 겉으로 잘 드러나지 않는 속마음을 보여 줘요",
  "day.branch": "태어난 날 아랫칸은 가까운 사람과 지낼 때의 내 모습을 보여 줘요",
  "month.stem": "태어난 달 윗칸은 학교나 일터에서 드러나는 내 모습을 보여 줘요",
  "month.branch": "태어난 달 아랫칸은 내가 태어난 계절이에요. 사주에서 힘이 가장 센 칸이에요",
  "year.stem": "태어난 해 윗칸은 집안에서 물려받은 분위기를 보여 줘요",
  "year.branch": "태어난 해 아랫칸은 내 띠이자 어릴 때의 바탕이에요",
};

// 01 십성 설명: "나와는 {…}"
export const TEN_GOD_DESC: Record<TenGod, string> = {
  비견: "어깨를 나란히 하는 친구 같은 사이예요.",
  겁재: "힘을 겨루며 함께 크는 경쟁자 같은 사이예요.",
  식신: "내가 즐겁게 키워 내는 재능 같은 사이예요.",
  상관: "생각을 말과 표현으로 거침없이 꺼내게 하는 사이예요.",
  편재: "찾아온 기회를 크게 붙잡게 하는 사이예요.",
  정재: "가진 것을 꾸준히 모으고 챙기게 하는 사이예요.",
  편관: "나를 단단하게 단련시키는 사이예요.",
  정관: "규칙과 책임으로 나를 바로 세워 주는 사이예요.",
  편인: "나만의 방식으로 배우게 하는 사이예요.",
  정인: "나를 돌보고 가르쳐 주는 사이예요.",
};

// 01 「나」 설명: 일간 10개 [무엇에 빗대는지, 어떤 때 강점이 드러나는지]
const DAY_MASTER: Record<HeavenlyStem, [string, string]> = {
  갑: ["곧게 위로 뻗는 큰 나무", "새로운 일을 먼저 시작하거나,\n한 방향으로 꾸준히 밀고 나갈 때"],
  을: ["바람에 휘어도 다시 일어서는 풀과 덩굴", "사람들 사이를 부드럽게 잇거나,\n상황에 맞춰 길을 찾아낼 때"],
  병: ["햇빛처럼 넓게 퍼지고 크게 타오르는 불", "좋아하는 일에 에너지를 쏟거나,\n사람들 앞에서 따뜻하게 이끌 때"],
  정: ["어둠 속을 은은하게 밝히는 촛불", "한 가지에 깊이 집중하거나,\n가까운 사람을 세심하게 챙길 때"],
  무: ["넓고 든든한 산과 큰 땅", "여러 사람을 품어 주거나,\n흔들리지 않고 중심을 잡을 때"],
  기: ["씨앗을 품고 길러 내는 밭의 흙", "필요한 것을 살뜰히 챙기거나,\n작은 것을 차근차근 키워 낼 때"],
  경: ["단단한 바위와 갓 캐낸 쇠", "결단을 내려야 하거나,\n옳다고 믿는 것을 끝까지 지킬 때"],
  신: ["잘 다듬어 반짝이는 보석", "꼼꼼하게 다듬거나,\n기준을 세워 완성도를 높일 때"],
  임: ["넓게 흐르는 큰 강과 바다", "멀리 보고 계획을 세우거나,\n새로운 곳으로 거침없이 나아갈 때"],
  계: ["땅을 촉촉이 적시는 비와 이슬", "조용히 살피고 헤아리거나,\n남이 놓친 것을 알아챌 때"],
};

// 02 오행 관계: 나를 돕는 오행(생아), 내가 힘을 쓰는 오행(아극)
const SUPPORTS: Record<ElementKey, ElementKey> = { wood: "water", fire: "wood", earth: "fire", metal: "earth", water: "metal" };
const MANAGES: Record<ElementKey, ElementKey> = { wood: "earth", fire: "metal", earth: "water", metal: "wood", water: "fire" };

// 02 1줄 비유: "출발→도착"
export const METAPHOR: Record<string, string> = {
  "water→wood": "물을 머금은 나무가 자라듯,",
  "wood→fire": "장작이 불을 살리듯,",
  "fire→earth": "타고 남은 재가 흙에 섞이듯,",
  "earth→metal": "땅속에서 쇠를 얻을 재료를 캐내듯,",
  "metal→water": "차가운 쇠 표면에 물방울이 맺히듯,",
  "wood→earth": "나무뿌리가 흙을 단단히 붙잡듯,",
  "fire→metal": "불에 달군 쇠로 도구를 만들듯,",
  "earth→water": "흙으로 둑을 쌓아 물길을 잡듯,",
  "metal→wood": "톱으로 나무를 잘라 쓰듯,",
  "water→fire": "물을 부어 불길을 잡듯,",
};

// 02 2줄 풀이: "나의 한자|칸 종류|상대 한자" 사전 → 없으면 십성 기본 문구
const EXAMPLE: Record<string, string> = {
  "丙|branch|卯": "배운 것과 주변의 조언이 내 힘이 돼요.",
  "丙|stem|乙": "누군가 차근차근 알려준 게 나중에 내 밑바탕이 돼요.",
  "丙|stem|甲": "궁금한 걸 내 방식으로 파고들면서 힘을 얻어요.",
  "丙|branch|寅": "관심 가는 분야에서 새로 알아낸 것이 내 힘이 돼요.",
  "丙|branch|申": "찾아온 기회를 내 손으로 성과로 바꿔요.",
  "丙|stem|庚": "쓸 수 있는 자원을 모아 새로운 일을 벌여요.",
  "丙|branch|酉": "시간과 돈을 꾸준히 들여 결과를 쌓아요.",
  "丙|stem|辛": "손에 들어온 돈과 자원을 알뜰하게 관리해요.",
};
const EXAMPLE_BY_GOD: Partial<Record<TenGod, string>> = {
  정인: "배운 것과 주변의 도움이 내 힘이 돼요.",
  편인: "관심 있는 걸 내 방식으로 알아가며 힘을 얻어요.",
  편재: "들어온 기회를 붙잡아 내 성과로 만들어 가요.",
  정재: "가진 자원을 꼼꼼히 챙기며 결과를 꾸준히 쌓아요.",
};

// 02 대표 칸 동점 순서 (월지 → 날 → 달 윗칸 → 해 → 시간). 날 윗칸('나')은 후보가 아님
const TIE_ORDER: Slot[] = ["month.branch", "day.branch", "month.stem", "year.stem", "year.branch", "hour.stem", "hour.branch"];

type Glyph = { slot: Slot; ko: string; hanja: string; element: ElementKey };

/** 받침 있으면 a, 없으면 b ("은"/"는"). 로/으로는 ㄹ받침도 b */
export function josa(word: string, a: string, b: string) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  const jong = c >= 0 && c < 11172 ? c % 28 : 0;
  return jong === 0 || (a === "으로" && jong === 8) ? b : a;
}

function glyphOf(pillars: SajuResult["pillars"], slot: Slot): Glyph | null {
  const [pos, row] = slot.split(".") as [Pos, Row];
  const p = pillars[pos];
  if (!p) return null;
  if (row === "stem") {
    const ko = p[0] as HeavenlyStem;
    return { slot, ko, hanja: HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(ko)], element: KEY[getHeavenlyStemElement(ko)] };
  }
  const ko = p[1] as EarthlyBranch;
  return { slot, ko, hanja: EARTHLY_BRANCHES_HANJA[EARTHLY_BRANCHES.indexOf(ko)], element: KEY[getEarthlyBranchElement(ko)] };
}

const label = (slot: Slot) => {
  const [pos, row] = slot.split(".") as [Pos, Row];
  return `${COLUMNS.find((c) => c.pos === pos)!.label} ${ROW_NAME[row]}`;
};
const tenGodOf = (me: HeavenlyStem, g: Glyph): TenGod =>
  g.slot.endsWith("stem") ? getTenGod(me, g.ko as HeavenlyStem) : getBranchTenGod(me, g.ko as EarthlyBranch);

function cellOf(pillars: SajuResult["pillars"], me: Glyph, slot: Slot): EasyCell {
  const g = glyphOf(pillars, slot);
  if (!g) return { element: null, ko: "?" };
  const sub = `${label(slot)} | ${g.ko}(${g.hanja})`;
  if (slot === "day.stem") {
    const [image, strength] = DAY_MASTER[g.ko as HeavenlyStem];
    const name = NAME[g.element];
    return {
      element: g.element,
      ko: g.ko,
      detail: {
        title: "이 칸이 바로 ‘나’예요",
        sub,
        paragraphs: [
          [`사주에서 이 칸은 ‘나 자신’을 대표해요.\n태어난 날의 윗글자인 ‘${g.ko}(${g.hanja})’${josa(g.ko, "을", "를")}\n나를 읽는 기준으로 삼아요.`],
          [`${g.ko}${josa(g.ko, "은", "는")} `, image, `이에요.\n그래서 ${strength}\n강점이 드러날 수 있어요.`],
          ["한마디로, 내 기본 기운은 ‘", name, `’${josa(name, "으로", "로")} 읽어요.`],
        ],
      },
    };
  }
  return {
    element: g.element,
    ko: g.ko,
    detail: {
      title: `${g.ko}(${g.hanja}) · ${NAME[g.element]}`,
      sub,
      paragraphs: [
        [`${SLOT_MEANING[slot]}.`],
        [`이 칸의 ‘${g.ko}’${josa(g.ko, "은", "는")} `, NAME[g.element], `이고,\n나와는 ${TEN_GOD_DESC[tenGodOf(me.ko as HeavenlyStem, g)]}`],
      ],
    },
  };
}

/** 02 한 카드: 후보 중 날 윗칸에서 가장 가까운 칸 (동점이면 TIE_ORDER 앞쪽) */
function energyCard(pillars: SajuResult["pillars"], me: Glyph, type: "supports" | "manages"): EasyMap["energy"][number] | null {
  const want = (type === "supports" ? SUPPORTS : MANAGES)[me.element];
  let best: Glyph | null = null;
  let bestDist = Infinity;
  for (const slot of TIE_ORDER) {
    const g = glyphOf(pillars, slot);
    if (!g || g.element !== want) continue;
    const [pos, row] = slot.split(".") as [Pos, Row];
    const dist = Math.abs(COLUMNS.findIndex((c) => c.pos === pos) - 1) + (row === "stem" ? 0 : 1);
    if (dist < bestDist) [best, bestDist] = [g, dist];
  }
  if (!best) return null;

  const key = `${me.hanja}|${best.slot.split(".")[1]}|${best.hanja}`;
  const example = EXAMPLE[key] ?? EXAMPLE_BY_GOD[tenGodOf(me.ko as HeavenlyStem, best)]!;
  const box = (g: Glyph, isMe: boolean) => ({ glyph: `${g.ko}(${g.hanja})`, element: g.element, caption: label(g.slot), ...(isMe && { me: true }) });
  const [from, to] = type === "supports" ? [best, me] : [me, best];
  return {
    title: type === "supports" ? "나를 돕는 쪽" : "내가 힘을 쓰는 쪽",
    from: box(from, from === me),
    to: box(to, to === me),
    text: `${METAPHOR[`${from.element}→${to.element}`]}\n${example}`,
  };
}

/** 01 내 사주 표 + 02 내 사주 속 기운. 시간 모름(pillars.hour null)이면 시간 두 칸은 "?"이고 02 후보에서 빠짐 */
export function easyTableAndEnergy(pillars: SajuResult["pillars"]): Pick<EasyMap, "table" | "energy"> {
  const me = glyphOf(pillars, "day.stem")!;
  return {
    table: {
      columns: COLUMNS.map((c) => ({
        label: c.label,
        sub: c.sub,
        top: cellOf(pillars, me, `${c.pos}.stem`),
        bottom: cellOf(pillars, me, `${c.pos}.branch`),
      })),
      me: { column: 1, row: "top" },
      ...(!pillars.hour && { note: "태어난 시간을 몰라 두 칸은 비워 뒀어요" }),
    },
    energy: [energyCard(pillars, me, "supports"), energyCard(pillars, me, "manages")].filter((e) => e !== null),
  };
}

/** 나이 = 올해 − 양력 출생 연도 */
export function ageOf(input: SajuInput, thisYear: number) {
  return thisYear - (input.calendar === "solar" ? input.year : lunarToSolar(input.year, input.month, input.day, input.leapMonth).year);
}

/** 나이가 든 대운 칸. ponytail: 첫 대운 전이면 첫 칸을 지금 칸으로 표시 (아직 시작 전이라는 표시는 없음) */
export function luckIndexOf(luck: { age: number }[], age: number) {
  return Math.max(0, luck.findLastIndex((l) => l.age <= age));
}

/** "기사" → "기사(己巳)" */
export function withHanja(ganji: string) {
  return `${ganji}(${HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(ganji[0] as HeavenlyStem)]}${EARTHLY_BRANCHES_HANJA[EARTHLY_BRANCHES.indexOf(ganji[1] as EarthlyBranch)]})`;
}

/**
 * 03 10년의 흐름: 지금 나이(올해 − 양력 출생 연도)가 든 대운 구간 ±1, 3개.
 * 첫 대운 전·첫 구간·마지막 구간이면 안쪽으로 밀어 3개 유지. title·body는 AI 단계에서 채움
 */
export function decadeOf(input: SajuInput, thisYear: number): EasyMap["flow"]["decade"] {
  const luck = fourPillarsOf(input).luckPillars!.pillars;
  const now = luckIndexOf(luck, ageOf(input, thisYear));
  const start = Math.min(Math.max(now - 1, 0), luck.length - 3);
  return {
    label: `${luck[now].age}세 구간`,
    options: luck.slice(start, start + 3).map((l, i) => {
      const end = (luck[start + i + 1]?.age ?? l.age + 10) - 1;
      return { range: `${l.age}–${end}세`, ganji: withHanja(l.korean) };
    }),
    current: now - start,
  };
}

/** 간지 "경자" → 윗글자 오행 + AI에 넘길 관계 풀이 + AI 실패 때 쓸 문구 */
function ganjiOf(me: HeavenlyStem, ganji: string, unit: "때" | "해" | "달") {
  const s = ganji[0] as HeavenlyStem;
  const b = ganji[1] as EarthlyBranch;
  const se = KEY[getHeavenlyStemElement(s)];
  const be = KEY[getEarthlyBranchElement(b)];
  const sGod = TEN_GOD_DESC[getTenGod(me, s)];
  return {
    ko: ganji,
    hanja: withHanja(ganji).slice(3, 5),
    element: se,
    hint: `윗글자 ${s}(${NAME[se]}): 나와는 ${sGod} 아랫글자 ${b}(${NAME[be]}): 나와는 ${TEN_GOD_DESC[getBranchTenGod(me, b)]}`,
    title: `${NAME[se]} 기운이 들어오는 ${unit}`,
    body: `윗글자 ‘${s}’${josa(s, "은", "는")} ${NAME[se]}이고,\n나와는 ${sGod}`,
  };
}

/** 그 해 7월 1일 정오의 연주(세운), 그 달 15일 정오의 월주(월운) */
export function yearMonthGanji(year: number, month: number) {
  const at = (m: number, d: number) =>
    fourPillarsOf({ year, month: m, day: d, calendar: "solar", leapMonth: false, time: "12:00", birthPlace: null, gender: "female" }).toObject();
  return { year: at(7, 1).year, month: at(month, 15).month };
}

/** AI에 넘길 해석 (서버가 정한 것만) */
export type MapHints = { me: string; pillars: string; energy: string[]; decade: string[]; year: string; month: string };

/**
 * 쉬운 버전 전체. ③·④ 문구는 템플릿으로 채워 두고, AI 문구가 있으면 그 위에 덮어씀 (sajuMapAi.withText).
 * date: 한국 날짜 YYYY-MM-DD
 */
export function easyMapOf(input: SajuInput, pillars: SajuResult["pillars"], date: string): { map: EasyMap; hints: MapHints } {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7));
  const me = glyphOf(pillars, "day.stem")!;
  const { table, energy } = easyTableAndEnergy(pillars);
  const decade = decadeOf(input, y);
  const decades = decade.options.map((o) => ganjiOf(me.ko as HeavenlyStem, o.ganji!, "때"));
  const g = yearMonthGanji(y, m);
  const year = ganjiOf(me.ko as HeavenlyStem, g.year, "해");
  const month = ganjiOf(me.ko as HeavenlyStem, g.month, "달");
  const flow = (label: string, x: typeof year) => ({ label, hanja: x.hanja, ko: x.ko, element: x.element, title: x.title, body: x.body });
  const support = energy.find((e) => e.title === "나를 돕는 쪽");

  return {
    map: {
      table,
      energy,
      flow: {
        decade: { ...decade, options: decade.options.map((o, i) => ({ ...o, element: decades[i].element, title: decades[i].title, body: decades[i].body })) },
        year: flow(`${y}년`, year),
        month: flow(`${m}월`, month),
      },
      life: {
        headline: "이번 달도\n내 속도로 가는 달",
        rows: [
          {
            label: "내 사주 표",
            tag: support ? `${support.from.glyph} → ${support.to.glyph}` : `${me.ko}(${me.hanja})`,
            text: support ? support.text.split("\n").at(-1)! : `내 기본 기운은 ${NAME[me.element]}이에요.`,
          },
          { label: `${m}월 흐름`, tag: withHanja(g.month), text: `${month.title}이에요.` },
        ],
        todo: { title: "이번 달 해볼 일", body: "이번 달 해보고 싶은 일 하나를 적어 보고,\n언제 해볼지 날짜를 정해봐요." },
      },
    },
    hints: {
      me: `${me.ko}(${me.hanja}), ${NAME[me.element]} — ${DAY_MASTER[me.ko as HeavenlyStem][0]}`,
      pillars: COLUMNS.filter((c) => pillars[c.pos]).map((c) => `${c.label} ${pillars[c.pos]}`).join(", "),
      energy: energy.map((e) => `${e.title}: ${e.from.glyph} → ${e.to.glyph}. ${e.text.replace("\n", " ")}`),
      decade: decade.options.map((o, i) => `${o.range} ${o.ganji}${i === decade.current ? " (지금)" : ""}. ${decades[i].hint}`),
      year: `${y}년 ${withHanja(g.year)}. ${year.hint}`,
      month: `${m}월 ${withHanja(g.month)}. ${month.hint}`,
    },
  };
}
