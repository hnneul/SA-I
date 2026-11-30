import {
  EARTHLY_BRANCHES,
  EARTHLY_BRANCHES_HANJA,
  HEAVENLY_STEMS,
  HEAVENLY_STEMS_HANJA,
  getBranchTenGod,
  getEarthlyBranchElement,
  getHeavenlyStemElement,
  getSolarTermsOfYear,
  getTenGod,
  getVoidBranches,
} from "manseryeok";
import type { EarthlyBranch, HeavenlyStem, TenGod } from "manseryeok";
import { ELEMENT_STYLE, type ElementKey, type Glyph, type LuckColumn, type TraditionalMap } from "../sajuMap"; // 상대 경로: check를 jiti로 바로 돌리려고
import { fourPillarsOf, type SajuInput, type SajuResult } from "./saju";
import { KEY, METAPHOR, NAME, TEN_GOD_DESC, ageOf, josa, luckIndexOf, withHanja, yearMonthGanji } from "./sajuMap";

// F-11 사주 맵 전통표 03-K~O (서버 전용). AI 없이 열 때마다 계산
// manseryeok 제공: 십성·대운·공망·절기. 지장간·12운성·12신살·신살·합형충은 아래 표로 직접 계산

const S = HEAVENLY_STEMS as readonly string[];
const B = EARTHLY_BRANCHES as readonly string[];

/** 지장간 (여기·중기·정기 순) */
const HIDDEN: Record<string, string> = {
  자: "임, 계", 축: "계, 신, 기", 인: "무, 병, 갑", 묘: "갑, 을", 진: "을, 계, 무", 사: "무, 경, 병",
  오: "병, 기, 정", 미: "정, 을, 기", 신: "무, 임, 경", 유: "경, 신", 술: "신, 정, 무", 해: "무, 갑, 임",
};
const TWELVE = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
/** 일간별 장생 자리. 양간은 순행, 음간은 역행 */
const LONG_LIFE: Record<string, string> = { 갑: "해", 을: "오", 병: "인", 정: "유", 무: "인", 기: "유", 경: "사", 신: "자", 임: "신", 계: "묘" };
const SINSAL12 = ["지살", "년살", "월살", "망신살", "장성살", "반안살", "역마살", "육해살", "화개살", "겁살", "재살", "천살"];

// 신살·길성 (일간 기준 지지)
const NOBLE: Record<string, string> = { 갑: "축미", 무: "축미", 경: "축미", 을: "자신", 기: "자신", 병: "해유", 정: "해유", 임: "사묘", 계: "사묘", 신: "인오" };
const TAEGEUK: Record<string, string> = { 갑: "자오", 을: "자오", 병: "묘유", 정: "묘유", 무: "진술축미", 기: "진술축미", 경: "인해", 신: "인해", 임: "사신", 계: "사신" };
const MUNCHANG: Record<string, string> = { 갑: "사", 을: "오", 병: "신", 정: "유", 무: "신", 기: "유", 경: "해", 신: "자", 임: "인", 계: "묘" };
const BAEKHO = ["갑진", "을미", "병술", "정축", "무진", "임술", "계축"];
const GOEGANG = ["경진", "경술", "임진", "임술", "무술"];
const GWIMUN = ["자유", "축오", "인미", "묘신", "진해", "사술"];
/** 신살 뜻 (이 순서로 표에 나열, 맨 앞 것을 한 줄 설명으로) */
const SINSAL_MEANING: Record<string, string> = {
  천을귀인: "어려울 때 돕는 사람을 뜻해요.",
  태극귀인: "일을 끝까지 이루는 힘을 뜻해요.",
  문창귀인: "배움과 글솜씨를 뜻해요.",
  도화살: "사람을 끄는 매력을 뜻해요.",
  역마살: "움직임과 이동이 많음을 뜻해요.",
  화개살: "혼자 깊이 파고드는 성향을 뜻해요.",
  양인살: "강한 추진력을 뜻해요.",
  백호살: "강한 기세를 뜻해요.",
  괴강살: "굽히지 않는 강한 기질을 뜻해요.",
  귀문관살: "예민한 감각과 직감을 뜻해요.",
  공망: "비어 있어 힘이 약한 자리를 뜻해요.",
};

/** 화면 왼쪽부터 시·일·월·연 */
const POS = [
  { key: "hour", name: "시주", word: "시각", palace: ["말년운", "자녀와 결실"] },
  { key: "day", name: "일주", word: "날", palace: ["중년운", "자아와 배우자"] },
  { key: "month", name: "월주", word: "달", palace: ["청년운", "부모와 사회"] },
  { key: "year", name: "연주", word: "해", palace: ["초년운", "조상과 환경"] },
] as const;
const COUNT = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟"];
const SEASON: [string, ElementKey][] = [["겨울", "water"], ["봄", "wood"], ["여름", "fire"], ["가을", "metal"]];

const stemGlyph = (ko: string): Glyph => {
  const i = S.indexOf(ko);
  return { ko, hanja: HEAVENLY_STEMS_HANJA[i], element: KEY[getHeavenlyStemElement(ko as HeavenlyStem)], yinYang: i % 2 ? "음" : "양" };
};
const branchGlyph = (ko: string): Glyph => {
  const i = B.indexOf(ko);
  return { ko, hanja: EARTHLY_BRANCHES_HANJA[i], element: KEY[getEarthlyBranchElement(ko as EarthlyBranch)], yinYang: i % 2 ? "음" : "양" };
};
const twelveOf = (me: string, br: string) => {
  const s = B.indexOf(LONG_LIFE[me]);
  const b = B.indexOf(br);
  return TWELVE[S.indexOf(me) % 2 ? (s - b + 12) % 12 : (b - s + 12) % 12];
};
/** 12신살: 삼합 기준 지지(base)의 지살 자리부터 셈 */
const sinsal12Of = (base: string, br: string) => SINSAL12[(B.indexOf(br) - [8, 5, 2, 11][B.indexOf(base) % 4] + 12) % 12];
const and = (a: string, b: string) => `${a}${josa(a.replace("’", ""), "과", "와")} ${b}`;
const q = (s: string) => `‘${s}’`;
const pct = (n: number, total: number) => Math.round((n * 1000) / total) / 10;
const kstDate = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

type Cell = { pos: number; row: "stem" | "branch"; ko: string; glyph: Glyph; god: TenGod };

/** 간지 한 칸 (대운·세운·월운 띠) */
function luckColumn(me: HeavenlyStem, label: string, ganji: string): LuckColumn {
  return {
    label,
    stem: stemGlyph(ganji[0]),
    stemGod: getTenGod(me, ganji[0] as HeavenlyStem),
    branch: branchGlyph(ganji[1]),
    branchGod: getBranchTenGod(me, ganji[1] as EarthlyBranch),
  };
}

/**
 * 전통표 전체. 시간 모름(pillars.hour null)이면 시주 칸은 비우고 비율·관계·신살에서 뺌.
 * now: 세운·월운의 「지금」을 절기로 정하는 기준 시각
 */
export function traditionalMapOf(input: SajuInput, pillars: SajuResult["pillars"], now: Date): TraditionalMap {
  const ganji = POS.map((p) => pillars[p.key]);
  const me = ganji[1]![0] as HeavenlyStem;
  const dayBranch = ganji[1]![1];
  const yearBranch = ganji[3]![1];
  const known = ganji.map((g, i) => (g ? i : -1)).filter((i) => i >= 0);

  // 칸 목록: 쉬운 버전 02와 같은 동점 순서 (월지 → 일지 → 월간 → 연간 → 연지 → 시간 → 시지), 일간 제외
  const order: [number, "stem" | "branch"][] = [[2, "branch"], [1, "branch"], [2, "stem"], [3, "stem"], [3, "branch"], [0, "stem"], [0, "branch"]];
  const cells: Cell[] = order
    .filter(([pos]) => ganji[pos])
    .map(([pos, row]) => {
      const ko = ganji[pos]![row === "stem" ? 0 : 1];
      return row === "stem"
        ? { pos, row, ko, glyph: stemGlyph(ko), god: getTenGod(me, ko as HeavenlyStem) }
        : { pos, row, ko, glyph: branchGlyph(ko), god: getBranchTenGod(me, ko as EarthlyBranch) };
    });
  const meGlyph = stemGlyph(me);
  const glyphCount = cells.length + 1;

  // ① 사주 표
  const table: TraditionalMap["table"] = {
    ilju: `${ganji[1]}일주 ${withHanja(ganji[1]!).slice(3, 5)}`,
    iljuDesc: "태어난 날의 두 글자",
    pillars: POS.map((p, i) => {
      const g = ganji[i];
      if (!g) return { name: p.name, stem: null, stemGod: "", branch: null, branchGod: "", hidden: "", twelve: "", sinsal: "" };
      return {
        name: p.name,
        stem: stemGlyph(g[0]),
        stemGod: getTenGod(me, g[0] as HeavenlyStem),
        branch: branchGlyph(g[1]),
        branchGod: getBranchTenGod(me, g[1] as EarthlyBranch),
        hidden: HIDDEN[g[1]],
        twelve: twelveOf(me, g[1]),
        sinsal: sinsal12Of(i === 3 ? dayBranch : yearBranch, g[1]),
      };
    }),
    howTo: [
      "① 왼쪽부터 태어난 시각, 날, 달, 해예요.",
      "② 색 있는 윗칸은 천간, 아랫칸은 지지예요.",
      `③ 일주의 위 ${q(me)}${josa(me, "과", "와")} 아래 ${q(dayBranch)}${josa(dayBranch, "을", "를")} 합쳐 ${ganji[1]}일주예요.`,
      ...(pillars.hour ? [] : ["④ 태어난 시간을 몰라 시주는 비워 뒀어요."]),
    ],
  };

  // ② 글자의 역할: 일간 말고 가장 많이 나온 두 글자
  const counted = new Map<string, { cell: Cell; n: number }>();
  for (const c of cells) {
    const k = `${c.row}${c.ko}`;
    counted.set(k, { cell: counted.get(k)?.cell ?? c, n: (counted.get(k)?.n ?? 0) + 1 });
  }
  const top = [...counted.values()].sort((a, b) => b.n - a.n).slice(0, 2).map((x) => x.cell);
  const helps = (c: Cell) => /인|비견|겁재/.test(c.god); // 인성·비겁은 나보다 앞(왼쪽)
  const chainOf = (g: Glyph) => ({ ko: g.ko, element: g.element, label: `${g.ko} | ${NAME[g.element]}` });
  const roleBody = (c: Cell) => {
    const e = c.glyph.element;
    const [a, m] = [q(c.ko), q(me)];
    if (/비견|겁재/.test(c.god)) return `${a}${josa(c.ko, "은", "는")} ${m}${josa(me, "과", "와")} 같은 ${NAME[e]} 기운이라 나란히 서요.`;
    if (/인/.test(c.god)) return `${METAPHOR[`${e}→${meGlyph.element}`]} ${a}${josa(c.ko, "은", "는")} ${m}${josa(me, "을", "를")} 도와요.`;
    if (/관/.test(c.god)) return `${METAPHOR[`${e}→${meGlyph.element}`]} ${a}${josa(c.ko, "은", "는")} ${m}${josa(me, "을", "를")} 다듬고 단련해요.`;
    if (/재/.test(c.god)) return `${METAPHOR[`${meGlyph.element}→${e}`]} ${m}${josa(me, "은", "는")} ${a}${josa(c.ko, "을", "를")} 다뤄 결과를 만들어요.`;
    return `${METAPHOR[`${meGlyph.element}→${e}`]} ${m}${josa(me, "은", "는")} ${a}${josa(c.ko, "으로", "로")} 힘을 꺼내 써요.`; // 식상
  };
  const hiddenLast = HIDDEN[dayBranch].slice(-1);
  const roles: TraditionalMap["roles"] = {
    title: `${and(q(top[0].ko), q(top[1].ko))}${josa(top[1].ko, "은", "는")} 무슨 뜻일까?`,
    chain: [...top.filter(helps).map((c) => chainOf(c.glyph)), chainOf(meGlyph), ...top.filter((c) => !helps(c)).map((c) => chainOf(c.glyph))],
    cards: [
      ...top.map((c) => ({ title: `${c.ko} → ${c.god}`, body: roleBody(c) })),
      {
        title: `${dayBranch} 속의 글자(지장간)`,
        body: `${q(dayBranch)} 안에 든 글자는 ${HIDDEN[dayBranch]}${josa(hiddenLast, "이에요", "예요")}.`,
      },
    ],
  };

  // ③ 글자 사이 관계 (합·충·형. 파·해·원진은 뺌)
  const lines: string[] = [];
  const stems = known.map((i) => ({ pos: i, ko: ganji[i]![0] }));
  const branches = known.map((i) => ({ pos: i, ko: ganji[i]![1] }));
  for (let x = 0; x < stems.length; x++)
    for (let y = x + 1; y < stems.length; y++) {
      const [a, b] = [S.indexOf(stems[x].ko), S.indexOf(stems[y].ko)];
      const pair = and(q(stems[x].ko), q(stems[y].ko)) + josa(stems[y].ko, "은", "는");
      if (Math.abs(a - b) === 5) lines.push(`${pair} 한 짝이에요(천간합).`);
      if (Math.abs(a - b) === 6 && Math.min(a, b) < 4) lines.push(`${pair} 서로 부딪혀요(충).`);
    }
  for (let x = 0; x < branches.length; x++)
    for (let y = x + 1; y < branches.length; y++) {
      const [a, b] = [B.indexOf(branches[x].ko), B.indexOf(branches[y].ko)];
      if (a === b) continue;
      const pair = and(q(branches[x].ko), q(branches[y].ko)) + josa(branches[y].ko, "은", "는");
      const two = branches[x].ko + branches[y].ko;
      if ((a + b) % 12 === 1) lines.push(`${pair} 한 짝이에요(육합).`);
      if (Math.abs(a - b) === 6) lines.push(`${pair} 서로 부딪혀요(충).`);
      if (["인사", "사신", "인신", "축술", "술미", "축미", "자묘"].some((h) => h === two || h === [...two].reverse().join("")))
        lines.push(`${pair} 서로 긁는 사이예요(형).`);
    }
  // 삼합·반합: 같은 무리(신자진 물, 사유축 쇠, 인오술 불, 해묘미 나무) 두 글자 이상, 반합은 왕지(자오묘유) 포함
  for (let gi = 0; gi < 4; gi++) {
    const group = [...new Set(branches.map((b) => b.ko))].filter((k) => B.indexOf(k) % 4 === gi);
    const element = NAME[(["water", "metal", "fire", "wood"] as const)[gi]];
    if (group.length === 3) lines.push(`${group.map(q).join(", ")}${josa(group[2], "이", "가")} 만나 ${element} 기운으로 뭉쳐요(삼합).`);
    else if (group.length === 2 && group.some((k) => B.indexOf(k) % 3 === 0))
      lines.push(`${and(q(group[0]), q(group[1]))}${josa(group[1], "이", "가")} 만나 ${element} 기운으로 뭉쳐요(반합).`);
  }
  // 같은 글자가 두 번 이상: 지지 먼저
  let twice: { ko: string; n: number } | null = null;
  for (const [row, list] of [["branch", branches], ["stem", stems]] as const) {
    for (const ko of new Set(list.map((c) => c.ko))) {
      const where = list.filter((c) => c.ko === ko).map((c) => POS[c.pos].word);
      if (where.length < 2) continue;
      twice ??= { ko, n: where.length };
      const at = `${where.slice(0, -1).join(", ")}${josa(where.at(-2)!, "과", "와")} ${where.at(-1)}`;
      const self = row === "branch" && "진오유해".includes(ko) ? "(자형)" : "";
      lines.push(`${at}에 같은 ${q(ko)}${josa(ko, "이", "가")} 나와요${self}.`);
    }
  }
  const uniq = [...new Set(lines)];
  if (twice) uniq.sort((a, b) => Number(b.includes(q(twice!.ko))) - Number(a.includes(q(twice!.ko))));

  // 신살·길성 (기둥별)
  const voids = getVoidBranches(me, dayBranch as EarthlyBranch) as string[];
  const sinsalRows = known.map((i) => {
    const [st, br] = [ganji[i]![0], ganji[i]![1]];
    const names = new Set<string>();
    if (NOBLE[me].includes(br)) names.add("천을귀인");
    if (TAEGEUK[me].includes(br)) names.add("태극귀인");
    if (MUNCHANG[me] === br) names.add("문창귀인");
    for (const base of [yearBranch, dayBranch]) {
      const s12 = sinsal12Of(base, br);
      if (s12 === "년살") names.add("도화살");
      if (s12 === "역마살") names.add("역마살");
      if (s12 === "화개살") names.add("화개살");
    }
    if (S.indexOf(me) % 2 === 0 && twelveOf(me, br) === "제왕") names.add("양인살");
    if (BAEKHO.includes(st + br)) names.add("백호살");
    if (GOEGANG.includes(st + br)) names.add("괴강살");
    const others = i === 1 ? branches.filter((b) => b.pos !== 1).map((b) => b.ko) : [dayBranch];
    if (others.some((o) => GWIMUN.includes(br + o) || GWIMUN.includes(o + br))) names.add("귀문관살");
    if (i !== 1 && voids.includes(br)) names.add("공망");
    return { pillar: POS[i].name, names: Object.keys(SINSAL_MEANING).filter((n) => names.has(n)) };
  });
  const firstSinsal = Object.keys(SINSAL_MEANING).find((n) => sinsalRows.some((r) => r.names.includes(n)));

  const age = ageOf(input, Number(kstDate(now).slice(0, 4)));
  const relations: TraditionalMap["relations"] = {
    title: twice
      ? `표에 ${COUNT[twice.n]} 번 나온 ${q(twice.ko)}`
      : uniq.length
        ? "서로 묶이고 부딪히는 글자"
        : "글자 사이 관계",
    card: uniq.length
      ? { title: twice ? `${q(twice.ko)}${josa(twice.ko, "은", "는")} 이렇게 읽어요` : "이렇게 읽어요", body: uniq.slice(0, 4).join("\n") }
      : { title: "이렇게 읽어요", body: "서로 묶이거나 부딪히는 글자 짝이 없어요.\n글자들이 각자 자리에서 제 역할을 해요." },
    sinsal: {
      title: "신살과 길성",
      desc: firstSinsal ? `${firstSinsal}${josa(firstSinsal, "은", "는")} ${SINSAL_MEANING[firstSinsal]}` : "표에 붙는 신살이 없어요.",
      rows: sinsalRows.map((r) => ({ pillar: r.pillar, text: r.names.join(", ") || "없음" })),
    },
    palaces: {
      title: "삶의 네 시기(궁성)",
      items: POS.map((p) => ({ pillar: p.name, name: p.palace[0], desc: p.palace[1] })),
      highlight: age < 20 ? 3 : age < 40 ? 2 : age < 60 ? 1 : 0,
    },
  };

  // ④ 오행·십성 비율
  const all = [meGlyph, ...cells.map((c) => c.glyph)];
  const elementCount = (Object.keys(NAME) as ElementKey[]).map((e) => ({ e, n: all.filter((g) => g.element === e).length }));
  const maxE = Math.max(...elementCount.map((x) => x.n));
  const topE = elementCount.filter((x) => x.n === maxE).map((x) => NAME[x.e]);
  const missing = elementCount.filter((x) => x.n === 0).map((x) => NAME[x.e]);
  const tieE = topE.length > 1;
  const godCount = new Map<string, number>();
  for (const c of cells) godCount.set(c.god, (godCount.get(c.god) ?? 0) + 1);
  const gods = [...godCount].sort((a, b) => b[1] - a[1]);
  const topG = gods.filter(([, n]) => n === gods[0][1]).map(([g]) => g);
  const [seasonName, seasonElement] = SEASON[Math.floor(((B.indexOf(ganji[2]![1]) + 1) % 12) / 3)];
  const balance: TraditionalMap["balance"] = {
    title: "내 사주에 많은 기운",
    elements: {
      title: "다섯 기운(오행)",
      center: topE.join(", "),
      centerSub: `${tieE ? "각 " : ""}${pct(maxE, glyphCount)}%`,
      items: elementCount.map((x) => ({ label: `${NAME[x.e]}(${ELEMENT_STYLE[x.e].hanja})`, element: x.e, percent: pct(x.n, glyphCount) })),
    },
    gods: {
      title: "나와의 관계(십성)",
      center: topG.length === 2 ? and(topG[0], topG[1]) : topG.join(", "),
      centerSub: `${topG.length > 1 ? "각 " : ""}${pct(gods[0][1], cells.length)}%`,
      items: gods.map(([label, n]) => ({ label, percent: pct(n, cells.length) })),
    },
    cards: [
      {
        title: tieE ? `${topE.join(", ")}${josa(topE.at(-1)!, "이", "가")} 같은 비율이에요` : `${topE[0]}${josa(topE[0], "이", "가")} 가장 많아요`,
        body:
          `사주표의 ${COUNT[glyphCount]} 글자 중 ${tieE ? "각각 " : ""}${COUNT[maxE]} 글자라 ${pct(maxE, glyphCount)}%${tieE ? "씩이에요" : "예요"}.` +
          (missing.length ? `\n${missing.join(", ")} 기운은 표에 없어요.` : ""),
      },
      {
        title: tieE ? "같은 비율이어도 계절을 봐요" : "태어난 계절도 함께 봐요",
        body: `${seasonName}에 태어나서 ${NAME[seasonElement]} 기운을 조금 더 눈여겨봐요.`,
      },
    ],
  };

  // ⑤ 대운 전체
  const luck = fourPillarsOf(input).luckPillars!.pillars;
  const nowLuck = luckIndexOf(luck, age);
  const cur = luck[nowLuck];
  const natal = known.map((i) => ({ word: POS[i].word, ganji: ganji[i]! }));
  const shared =
    natal.map((n) => ({ ...n, row: 1 })).find((n) => n.ganji[1] === cur.korean[1]) ?? natal.map((n) => ({ ...n, row: 0 })).find((n) => n.ganji[0] === cur.korean[0]);
  const decadeCard = (() => {
    if (shared) {
      const ko = cur.korean[shared.row];
      const g = shared.row ? branchGlyph(ko) : stemGlyph(ko);
      return {
        title: `두 칸에 같은 ${q(ko)}${josa(ko, "이", "가")} 있어요`,
        body:
          `${cur.age}세 칸은 ${q(cur.korean)}, 태어난 ${shared.word} 칸은 ${q(shared.ganji)}${josa(shared.ganji, "이에요", "예요")}.\n` +
          `두 칸의 ${shared.row ? "아랫글자" : "윗글자"}가 모두 ‘${ko}(${g.hanja})’${josa(ko, "이에요", "예요")}.\n\n` +
          `${q(ko)}${josa(ko, "은", "는")} ${NAME[g.element]} 기운을 뜻해요. ${cur.age}세부터 10년 동안\n원래 사주에 있던 ${NAME[g.element]} 기운이 다시 나타난다고 봐요.`,
      };
    }
    const [s, b] = [cur.korean[0], cur.korean[1]];
    return {
      title: `지금은 ${q(cur.korean)} 대운이에요`,
      body:
        `윗글자 ${q(s)}${josa(s, "은", "는")} ${NAME[stemGlyph(s).element]}이고,\n나와는 ${TEN_GOD_DESC[getTenGod(me, s as HeavenlyStem)]}\n\n` +
        `아랫글자 ${q(b)}${josa(b, "은", "는")} ${NAME[branchGlyph(b).element]}이고,\n나와는 ${TEN_GOD_DESC[getBranchTenGod(me, b as EarthlyBranch)]}`,
    };
  })();
  const decades: TraditionalMap["decades"] = {
    title: "10년의 흐름",
    label: "대운",
    note: `옆으로 밀면 ${luck.at(-1)!.age}세까지 볼 수 있어요`,
    columns: luck.map((l) => luckColumn(me, `${l.age}세`, l.korean)),
    current: nowLuck,
    card: decadeCard,
  };

  // ⑥ 세운·월운: 지금 든 절(입춘·경칩…)로 달을 정함. 소한 전이면 지난해 12월(대설)
  const thisYear = Number(kstDate(now).slice(0, 4));
  const jeol = (y: number) => getSolarTermsOfYear(y).filter((t) => t.index % 2 === 0);
  const found = jeol(thisYear).findLast((t) => t.date <= now);
  const term = found ?? jeol(thisYear - 1).at(-1)!;
  const labelYear = found ? thisYear : thisYear - 1;
  const labelMonth = term.index / 2 + 1;
  const ganjiYear = labelMonth >= 2 ? labelYear : labelYear - 1;
  const yearCols = Array.from({ length: 10 }, (_, i) => ganjiYear - 2 + i).map((y) => luckColumn(me, `${y}년`, yearMonthGanji(y, 7).year));
  const monthCols = Array.from({ length: 12 }, (_, i) => 12 - i).map((m) => luckColumn(me, `${m}월`, yearMonthGanji(labelYear, m).month));
  const curYear = yearCols[2];
  const curMonth = monthCols[12 - labelMonth];
  const md = (d: Date) => `${Number(kstDate(d).slice(5, 7))}월 ${Number(kstDate(d).slice(8, 10))}일`;
  const natalNote = (c: LuckColumn) => {
    const g = c.stem.ko + c.branch.ko;
    const hit =
      natal.map((n) => ({ ...n, ko: g })).find((n) => n.ganji === g) ??
      natal.map((n) => ({ ...n, ko: g[0] })).find((n) => n.ganji[0] === g[0]) ??
      natal.map((n) => ({ ...n, ko: g[1] })).find((n) => n.ganji[1] === g[1]);
    return hit && `태어난 ${hit.word}에도 ${q(hit.ko)}${josa(hit.ko, "이", "가")} 있어요.`;
  };
  const ipchun = jeol(ganjiYear)[1];
  const yg = curYear.stem.ko + curYear.branch.ko;
  const mg = curMonth.stem.ko + curMonth.branch.ko;
  const yearsMonths: TraditionalMap["yearsMonths"] = {
    title: "해와 달의 흐름",
    years: {
      label: "한 해(세운)",
      note: natalNote(curYear) ?? `입춘(${md(ipchun.date)})부터 ${q(yg)}년이에요.`,
      columns: yearCols,
      current: 2,
    },
    months: {
      label: "한 달(월운)",
      note: natalNote(curMonth) ?? `${term.name}(${md(term.date)})부터 ${q(mg)}월이에요.`,
      columns: monthCols,
      current: 12 - labelMonth,
    },
  };

  return { table, roles, relations, balance, decades, yearsMonths };
}
