import type { HeavenlyStem } from "manseryeok";
import { getBranchTenGod, getTenGod } from "manseryeok";
import type { EarthlyBranch } from "manseryeok";
import type { EasyMap, ElementKey } from "../sajuMap";
import { NAME, josa, METAPHOR, TEN_GOD_DESC } from "./sajuMap";

// 계산된 글자에 시안의 표현을 연결한다. AI 호출이나 별도 성격 판정을 하지 않는다.
const HEADLINE: Record<string, string> = {
  갑: "큰 나무처럼 곧게 자라는 사람",
  을: "풀처럼 유연하게 길을 찾는 사람",
  병: "햇볕처럼 따뜻한 사람",
  정: "촛불처럼 은은하게 빛나는 사람",
  무: "산처럼 든든하게 중심을 잡는 사람",
  기: "밭처럼 살뜰하게 길러 내는 사람",
  경: "바위처럼 단단한 사람",
  신: "보석처럼 섬세하게 다듬는 사람",
  임: "큰 강처럼 넓게 흐르는 사람",
  계: "이슬처럼 세심하게 살피는 사람",
};
const ELEMENT_COPY: Record<ElementKey, { title: string; body: string; caution: string }> = {
  fire: {
    title: "햇볕 같은 불",
    body: "불은 햇볕처럼 따뜻하고 뜨거운 성질이라,\n좋아하는 일엔 먼저 나서고 곁의 사람을 잘 챙겨요.",
    caution: "빨리 타오르는 만큼 빨리 지칠 수 있어요.\n가끔은 쉬어 가도 괜찮아요.",
  },
  wood: { title: "쑥쑥 자라는 나무", body: "나무는 위로 쑥쑥 자라는 성질이라,\n배우고 커 가는 걸 좋아하는 바탕을 갖고 태어났어요.", caution: "" },
  earth: { title: "씨앗을 품는 흙", body: "흙은 씨앗을 품고 길러 내는 기운에 비유해요.\n필요한 것을 챙기고 차근차근 키워 가는 모습으로 읽어요.", caution: "" },
  metal: { title: "단단하게 다듬는 쇠", body: "쇠는 단단한 바위와 반짝이는 보석에 비유해요.\n기준을 세우고 완성도를 높여 가는 모습으로 읽어요.", caution: "" },
  water: { title: "유연하게 흐르는 물", body: "물은 넓게 흐르는 강과 땅을 적시는 비에 비유해요.\n살피고 헤아리며 길을 찾아가는 모습으로 읽어요.", caution: "" },
};
const SUMMARY: Record<ElementKey, string> = {
  fire: "그래서 먼저 다가가 온기를 건네요.\n좋아하는 일 앞에선 망설이지 않고요.",
  wood: "새로운 것을 배우며 한 걸음씩 자라요.\n상황에 맞춰 길을 찾아가고요.",
  earth: "필요한 것을 살뜰히 챙겨요.\n작은 일도 차근차근 키워 가고요.",
  metal: "기준을 세우고 꼼꼼하게 다듬어요.\n완성도를 높이는 데 힘을 쓰고요.",
  water: "조용히 살피고 넓게 헤아려요.\n새로운 길을 유연하게 찾아가고요.",
};
const SLOT = ["속마음과 앞날", "진짜 나", "사람들 속의 나", "나의 뿌리"];

export function presentEasyMap(map: EasyMap): EasyMap {
  const me = map.table.columns[1].top;
  const counts = Object.fromEntries(Object.keys(NAME).map((k) => [k, 0])) as Record<ElementKey, number>;
  for (const c of map.table.columns) for (const cell of [c.top, c.bottom]) if (cell.element) counts[cell.element]++;
  // 같은 수이면 나의 기본 기운을 먼저 보고, 나머지는 오행 순서로 고른다.
  const order = [me.element!, ...(Object.keys(NAME).filter((k) => k !== me.element) as ElementKey[])];
  const most = order.reduce((a, b) => (counts[b] > counts[a] ? b : a));
  const columns = map.table.columns.map((c, i) => ({
    ...c,
    sub: i === 0 ? "속마음과 앞날" : c.sub,
    ...Object.fromEntries(
      (["top", "bottom"] as const).map((row) => {
        const cell = c[row];
        if (!cell.element) return [row, cell];
        const copy = ELEMENT_COPY[cell.element];
        return [
          row,
          {
            ...cell,
            reading: {
              title: copy.title,
              body: `이 칸은 ‘${SLOT[i]}’${josa(SLOT[i], "을", "를")} 보여 주는 자리예요.\n${copy.body}`,
              ...(i === 1 && row === "top" && copy.caution ? { caution: copy.caution } : {}),
            },
          },
        ];
      }),
    ),
  }));
  const bodyOf = (element: ElementKey, incoming: string, unit: string, body: string) => {
    if (!body.includes("윗글자")) return body;
    if (element === me.element)
      return `${NAME[element]}${josa(NAME[element], "이", "가")} 한 번 더 세지는 ${unit}예요.\n하고 싶은 일이 많아져도 쉬는 날을 꼭 챙기세요.`;
    const god = godFor(me.ko, incoming, "stem");
    const examples: Record<string, string> = {
      정인: "배운 것과 주변의 조언이 내 힘이 돼요.",
      편인: "관심 있는 걸 내 방식으로 알아가며 힘을 얻어요.",
      편재: "찾아온 기회를 내 성과로 바꿔요.",
      정재: "가진 것과 경험을 꾸준히 가꿔 나가요.",
      식신: "배운 것을 내 말과 행동으로 표현해요.",
      상관: "배운 것을 내 말과 행동으로 표현해요.",
    };
    const metaphor = METAPHOR[`${me.element}→${element}`] ?? METAPHOR[`${element}→${me.element}`];
    const end = unit === "달" && /식신|상관/.test(god) ? "배운 것을 작은 결과물로 옮겨 보세요." : (examples[god] ?? TEN_GOD_DESC[god]);
    return `${metaphor ?? `${NAME[element]} 기운과 함께,`}\n${end}`;
  };
  return {
    ...map,
    table: {
      ...map.table,
      columns: columns as EasyMap["table"]["columns"],
      headline: HEADLINE[me.ko],
      summary: { title: `내 사주에는 ${NAME[most]} 기운이 많아요`, body: SUMMARY[most] },
    },
    flow: {
      ...map.flow,
      decade: {
        ...map.flow.decade,
        options: map.flow.decade.options.map((o) => ({ ...o, body: o.element && o.ganji ? bodyOf(o.element, o.ganji[0], "때", o.body ?? "") : o.body })),
      },
      year: { ...map.flow.year, body: bodyOf(map.flow.year.element, map.flow.year.ko[0], "해", map.flow.year.body) },
      month: { ...map.flow.month, body: bodyOf(map.flow.month.element, map.flow.month.ko[0], "달", map.flow.month.body) },
    },
  };
}

export function godFor(me: string, ko: string, row: "stem" | "branch") {
  return row === "stem" ? getTenGod(me as HeavenlyStem, ko as HeavenlyStem) : getBranchTenGod(me as HeavenlyStem, ko as EarthlyBranch);
}
