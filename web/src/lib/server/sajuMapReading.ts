import type { Glyph, LuckColumn, MapExplanation, MapSelection, PeriodReading, RelationReading, TraditionalMap, TraditionalReading } from "../sajuMap";
import { NAME, josa, TEN_GOD_DESC } from "./sajuMap";

const POS = ["시주", "일주", "월주", "연주"];
const STEM_POS = ["시간", "일간", "월간", "연간"];
const BRANCH_POS = ["시지", "일지", "월지", "연지"];
const groups = ["신자진", "사유축", "인오술", "해묘미"];
const groupElements = ["물", "쇠", "불", "나무"];
const glyphText = (g: Glyph) => `${g.ko}(${g.hanja})`;
const keyOf = (s: MapSelection) => `${s.column}.${s.row}`;
const pick = (title: string, label: string, body: string, highlights: MapSelection[], question?: string): MapExplanation => ({
  title,
  label,
  body,
  highlights,
  question: question ?? `내 사주의 ${title}에 대해 더 알려줘`,
});

/** 기존 계산 결과를 3개 탭의 선택 상태로 변환한다. 계산 결과와 화면 상태는 별도로 보관한다. */
export function traditionalReadingOf(map: TraditionalMap): TraditionalReading {
  const pillars = map.table.pillars;
  const me = pillars[1].stem!;
  const glyphs: TraditionalReading["glyphs"] = {};
  const items: TraditionalReading["items"] = {};
  const all: { column: number; row: "stem" | "branch"; glyph: Glyph; god: string }[] = [];
  pillars.forEach((p, column) => {
    for (const row of ["stem", "branch"] as const) {
      const g = p[row];
      if (!g) continue;
      const god = row === "stem" ? p.stemGod : p.branchGod;
      const sel = { column, row };
      all.push({ ...sel, glyph: g, god });
      const label = `선택한 글자 · ${(row === "stem" ? STEM_POS : BRANCH_POS)[column]} ${glyphText(g)}`;
      let title =
        row === "stem" && column === 1 ? `${NAME[g.element]}에 비유하는 나의 기운` : `${g.ko}${josa(g.ko, "은", "는")} ${NAME[g.element]}의 기운으로 읽어요`;
      let body =
        row === "stem" && column === 1
          ? `‘${g.ko}’${josa(g.ko, "은", "는")} 나를 나타내는 글자, 일간이에요.\n다른 글자와의 관계를 읽을 때\n이 글자를 나의 기준으로 삼아요.`
          : `${POS[column]}의 ${row === "stem" ? "윗글자" : "아랫글자"} ‘${g.ko}’${josa(g.ko, "은", "는")} ${NAME[g.element]}(${g.yinYang})${josa(g.yinYang, "이에요", "예요")}.\n${row === "branch" ? `그 안에는 ‘${p.hidden.replaceAll(", ", "·")}’${josa(p.hidden.slice(-1), "이", "가")} 들어 있어요.\n지지 안에 든 이 글자들을 지장간이라고 해요.` : `‘${me.ko}’와의 관계는 ${god}${josa(god, "이에요", "예요")}.\n${TEN_GOD_DESC[god as keyof typeof TEN_GOD_DESC] ?? "글자 사이의 관계를 함께 살펴봐요."}`}`;
      if (column === 1 && row === "stem" && g.ko === "병") {
        title = "햇빛에 비유하는 불의 기운";
        body = "‘병’은 나를 나타내는 글자, 일간이에요.\n햇빛처럼 넓게 퍼지는 불에 비유해요.\n다른 글자와의 관계를 읽을 때\n이 글자를 나의 기준으로 삼아요.";
      }
      if (me.ko === "병" && g.ko === "기" && row === "stem") {
        title = "생각을 밖으로 펼치는 상관";
        body = `${POS[column]}의 윗글자 ‘기’는 흙(음)이에요.\n불이 흙을 만들듯 ‘병’이 키워 내는 글자라\n상관이라고 하며, 표현과 재주로 읽어요.`;
      }
      if (me.ko === "병" && g.ko === "해" && row === "branch") {
        title = "나를 다듬는 물의 기운";
        body = `${POS[column]}의 아랫글자 ‘해’는 물(음)이에요.\n물이 불을 누르듯 ‘병’을 단속하는 글자라\n편관이라고 하며, 규칙과 긴장으로 읽어요.`;
      }
      if (me.ko === "병" && g.ko === "을" && row === "stem") {
        title = column === 3 && pillars.filter((p) => p.stem?.ko === "을").length > 1 ? "한 번 더 나오는 정인" : "나를 키워 주는 정인";
        body = `${POS[column]}의 윗글자 ‘을’은 나무(음)예요.\n나무가 불을 살리듯 ‘병’을 돕는 글자라\n정인이라고 하며, 배움과 도움으로 읽어요.`;
      }
      if (me.ko === "병" && g.ko === "유" && row === "branch") {
        title = column === 3 && pillars.filter((p) => p.branch?.ko === "유").length > 1 ? "두 번 놓인 정재" : "내가 다루는 쇠의 기운";
        body = `${POS[column]}의 아랫글자 ‘유’는 쇠(음)예요.\n불이 쇠를 녹여 다루듯 ‘병’이 힘을 쓰는 글자라\n정재라고 하며, 꾸준히 모으는 결과로 읽어요.`;
      }
      glyphs[keyOf(sel)] = pick(title, label, body, [sel], `내 사주의 ${glyphText(g)}은 무슨 뜻이야?`);
    }
    if (p.branch) {
      const g = p.branch;
      const same = pillars.flatMap((other, i) => (other.branch?.ko === g.ko ? [{ column: i, row: "branch" as const }] : []));
      items[`hidden.${column}`] = pick(
        `${g.ko} 안에는 ${p.hidden.replaceAll(", ", "·")}${josa(p.hidden.slice(-1), "이", "가")} 있어요`,
        "선택한 항목 · 지장간",
        `지장간은 지지 안에 들어 있는 천간이에요.\n${POS[column]}의 ‘${g.ko}’ 아래 지장간 행을 보면\n‘${p.hidden.replaceAll(", ", "·")}’${josa(p.hidden.slice(-1), "을", "를")} 확인할 수 있어요.`,
        same,
      );
      items[`twelve.${column}`] = pick(
        `${me.ko}${josa(me.ko, "이", "가")} ${g.ko}에서 만나는 단계, ${p.twelve}`,
        "선택한 항목 · 12운성",
        `12운성은 일간의 기운을 열두 단계에 빗대어\n읽는 항목이에요. 일간 ‘${me.ko}’과 ${BRANCH_POS[column]}\n‘${g.ko}’${josa(g.ko, "이", "가")} 만나는 자리를 ‘${p.twelve}’로 표시해요.`,
        same,
      );
      items[`sinsal.${column}`] = pick(
        `${g.ko}에는 ${p.sinsal}${josa(p.sinsal, "이", "가")} 있어요`,
        "선택한 항목 · 12신살",
        `12신살은 글자의 관계에 붙이는 보조 표시예요.\n이 표에서는 ${POS[column]} ‘${g.ko}’ 아래에\n${p.sinsal}${josa(p.sinsal, "이", "가")} 적혀 있어요.`,
        same,
      );
    }
  });
  for (const [id, explanation] of Object.entries(glyphs)) {
    const [column, row] = id.split(".");
    const c = Number(column),
      g = pillars[c][row as "stem" | "branch"]!;
    explanation.heading =
      c === 1 && row === "stem"
        ? `내 사주의 중심, ${glyphText(g)}`
        : `태어난 ${["시간", "날", "달", "해"][c]}의 ${row === "stem" ? "윗글자" : "아랫글자"}, ${glyphText(g)}`;
  }
  for (let c = 0; c < pillars.length; c++) {
    const g = pillars[c].branch;
    if (!g) continue;
    items[`hidden.${c}`].heading = `${g.ko} 안의 글자 읽기`;
    items[`twelve.${c}`].heading = `${g.ko} 아래의 ${pillars[c].twelve} 읽기`;
    items[`twelve.${c}`].highlights.unshift({ column: 1, row: "stem" });
    items[`sinsal.${c}`].heading = c === 1 ? "내 표의 보조 표시 읽기" : `${g.ko} 아래의 보조 표시 읽기`;
  }
  if (pillars[0].branch) {
    items["sinsal.1"].title =
      `${pillars[0].branch.ko}에는 ${pillars[0].sinsal}, ${pillars[1].branch!.ko}에는 ${pillars[1].sinsal}${josa(pillars[1].sinsal, "이", "가")} 있어요`;
    items["sinsal.1"].body =
      `12신살은 글자의 관계에 붙이는 보조 표시예요.\n이 표에서는 시주 ‘${pillars[0].branch.ko}’ 아래에 ${pillars[0].sinsal},\n일주 ‘${pillars[1].branch!.ko}’ 아래에 ${pillars[1].sinsal}${josa(pillars[1].sinsal, "이", "가")} 적혀 있어요.`;
    items["sinsal.1"].highlights = [
      { column: 0, row: "branch" },
      { column: 1, row: "branch" },
    ];
  }
  const godCells = all.filter((c) => !(c.column === 1 && c.row === "stem"));
  const godHighlights = godCells.filter((c) => /인|재/.test(c.god)).map(({ column, row }) => ({ column, row }));
  const godList = [...new Set(godCells.map((c) => c.god))];
  items.gods = pick(
    "글자마다 나와의 관계를 읽어요",
    "선택한 항목 · 십성",
    `십성은 나를 나타내는 ‘${me.ko}’과 다른 글자의\n관계 이름이에요. 내 표에서는 ${godList.join("·")}\n관계를 확인할 수 있어요.`,
    godHighlights,
    "내 사주의 십성은 무슨 뜻이야?",
  );
  if (me.ko === "병" && pillars[2].stem?.ko === "을" && pillars[3].stem?.ko === "을" && pillars[2].branch?.ko === "유" && pillars[3].branch?.ko === "유")
    items.gods = pick(
      "을과 유에 서로 다른 관계가 붙어요",
      "선택한 항목 · 십성",
      "십성은 나를 나타내는 ‘병’과 다른 글자의\n관계 이름이에요. 월주·연주의 ‘을’은 정인,\n두 ‘유’는 정재로 적혀 있어요.",
      godHighlights,
      "내 사주의 십성은 무슨 뜻이야?",
    );
  if (me.ko === "병" && pillars[2].stem?.ko === "을" && pillars[3].stem?.ko === "을" && pillars[2].branch?.ko === "유" && pillars[3].branch?.ko === "유")
    items.gods.chat = { title: "십성 · 을과 유의 관계", summary: "월주·연주의 을은 정인, 두 유는 정재" };
  items.gods.heading = "내 표의 십성 읽기";
  items.gods.highlights.unshift({ column: 1, row: "stem" });
  const relations: RelationReading[] = [];
  const definitions = [
    { id: "support", tab: "도움받기", pattern: /인/, heading: "나를 돕는 기운", title: "배움과 조언이 나를 채워요" },
    { id: "manage", tab: "힘 쓰기", pattern: /재/, heading: "내 힘을 쓰는 기운", title: "배운 것을 결과로 이어가요" },
    { id: "control", tab: "다듬기", pattern: /관/, heading: "나를 다듬는 기운", title: "규칙과 책임이 나를 다듬어요" },
    { id: "express", tab: "펼치기", pattern: /식신|상관/, heading: "내가 펼치는 기운", title: "생각과 재주를 밖으로 꺼내요" },
  ];
  for (const def of definitions) {
    const cells = godCells.filter((c) => def.pattern.test(c.god));
    if (!cells.length) continue;
    const gods = [...new Set(cells.map((c) => c.god))].join("·");
    const highlights: MapSelection[] = [{ column: 1, row: "stem" }, ...cells.map(({ column, row }) => ({ column, row }))];
    const sameGlyph = cells.every((c) => c.glyph.ko === cells[0].glyph.ko);
    const otherLabel = sameGlyph
      ? `${cells.map((c) => POS[c.column]).join("·")}의 ${cells[0].glyph.ko}(${NAME[cells[0].glyph.element]}${def.id === "manage" ? `·${cells[0].glyph.yinYang}` : ""})`
      : `${cells.map((c) => `${POS[c.column]}의 ${c.glyph.ko}`).join("·")}(${NAME[cells[0].glyph.element]})`;
    const meLabel = `일주의 ${me.ko}(${NAME[me.element]}${def.id === "manage" ? `·${me.yinYang}` : ""})`;
    const label = def.id === "manage" || def.id === "express" ? `${meLabel} → ${otherLabel}` : `${otherLabel} → ${meLabel}`;

    let body = `${cells
      .map((c) => `‘${c.glyph.ko}’`)
      .filter((c, i, a) => a.indexOf(c) === i)
      .join(
        "·",
      )}와 나를 나타내는 ‘${me.ko}’의\n관계를 ${gods}${josa(gods.slice(-1), "이라고", "라고")} 해요.\n${TEN_GOD_DESC[cells[0].god as keyof typeof TEN_GOD_DESC]}`;
    if (me.ko === "병") {
      if (def.id === "support" && cells.length === 2 && cells.every((c) => c.glyph.ko === "을"))
        body = "내 표의 두 ‘을’이 나를 나타내는 ‘병’을 도와요.\n나무가 불을 키우는 이 관계를 정인이라고 해요.\n배움과 주변의 도움을 내 힘으로 받는 관계예요.";
      if (def.id === "manage" && cells.length === 2 && cells.every((c) => c.glyph.ko === "유"))
        body = "양의 불 ‘병’이 음의 쇠 ‘유’를 다루는 관계를\n정재라고 해요. 그래서 두 ‘유’를 같은 정재로\n읽고, 내 힘으로 결과를 만드는 관계로 풀이해요.";
      if (def.id === "control" && cells[0].glyph.ko === "해" && cells[0].column === 0)
        body = "시주의 ‘해’가 나를 나타내는 ‘병’을 눌러요.\n물이 불을 다스리는 이 관계를 편관이라고 해요.\n책임과 긴장 속에서 단단해지는 관계예요.";
      if (def.id === "express" && cells.some((c) => c.glyph.ko === "기" && c.column === 0) && cells.some((c) => c.glyph.ko === "진" && c.column === 1))
        body = "‘병’이 시주의 ‘기’와 바로 아래 ‘진’을 키워요.\n불이 흙을 만드는 이 관계를 상관·식신이라고 해요.\n표현하고 만들어 내는 힘으로 읽어요.";
    }
    relations.push({ id: def.id, tab: def.tab, heading: `${gods} · ${def.heading}`, ...pick(def.title, label, body, highlights) });
  }
  const branches = all.filter((c) => c.row === "branch");
  const pair = branches
    .flatMap((a, i) => branches.slice(i + 1).map((b) => ({ a, b })))
    .find(({ a, b }) => ["자축", "인해", "묘술", "진유", "사신", "오미"].some((k) => k === a.glyph.ko + b.glyph.ko || k === b.glyph.ko + a.glyph.ko));
  if (pair) {
    const { a, b } = pair;
    const x = a.glyph.ko,
      y = b.glyph.ko;
    relations.push({
      id: "pair",
      tab: "짝 이루기",
      heading: `${x}과 ${y}가 만나는 자리`,
      ...pick(
        "따로 있는 글자도 연결해 읽어요",
        `${BRANCH_POS[a.column]} ${glyphText(a.glyph)} ↔ ${BRANCH_POS[b.column]} ${glyphText(b.glyph)}`,
        `${POS[a.column]}의 아랫글자 ‘${x}’과 ${POS[b.column]}의 ‘${y}’는\n한 짝을 이루는 육합이며, 이 짝을 ${x}${y}합이라고\n해요. 각 글자의 뜻에 두 글자의 관계를 더해요.`,
        [a, b].map(({ column, row }) => ({ column, row })),
      ),
    });
  }
  const repeated = branches.find((c) => branches.filter((o) => o.glyph.ko === c.glyph.ko).length > 1);
  if (repeated) {
    const same = branches.filter((c) => c.glyph.ko === repeated.glyph.ko);
    const k = repeated.glyph.ko;
    relations.push({
      id: "repeat",
      tab: "반복 보기",
      heading: `두 번 나타나는 ${glyphText(repeated.glyph)}`,
      ...pick(
        `반복되는 ‘${k}’도 함께 살펴봐요`,
        same.map((c) => `${BRANCH_POS[c.column]} ${glyphText(c.glyph)}`).join(" ↔ "),
        `${same.map((c) => POS[c.column]).join("와 ")}의 아랫글자에 같은 ‘${k}’${josa(k, "이", "가")} 있어요.\n${"진오유해".includes(k) ? `이 두 자리에서 ‘${k}’${josa(k, "이", "가")} 겹치는 관계를\n${k}${k}자형이라고 해요.` : "반복되는 글자가 놓인 자리를 함께 살펴봐요."}`,
        same.map(({ column, row }) => ({ column, row })),
      ),
    });
  }
  const period = (c: LuckColumn, label: string, id: string): PeriodReading => {
    const exact = pillars.findIndex((p) => p.stem?.ko === c.stem.ko && p.branch?.ko === c.branch.ko);
    const branch = pillars.findIndex((p) => p.branch?.ko === c.branch.ko);
    const stem = pillars.findIndex((p) => p.stem?.ko === c.stem.ko);
    const half = pillars.findIndex((p) => p.branch && groups.some((group) => group.includes(p.branch!.ko) && group.includes(c.branch.ko)));
    const natalColumn = exact >= 0 ? exact : branch >= 0 ? branch : stem >= 0 ? stem : half >= 0 ? half : 1;
    const natal = pillars[natalColumn];
    const matched: ("stem" | "branch")[] = exact >= 0 ? ["stem", "branch"] : branch >= 0 ? ["branch"] : stem >= 0 ? ["stem"] : half >= 0 ? ["branch"] : [];
    const same = exact >= 0 || branch >= 0 || stem >= 0;
    const g = matched[0] === "stem" ? c.stem : c.branch;
    const ganji = c.stem.ko + c.branch.ko;
    let title = same
      ? exact >= 0
        ? `내 사주의 ${ganji}가 다시 나타나요`
        : `내 사주의 ${NAME[g.element]} 기운이 다시 와요`
      : `${ganji}의 흐름을 함께 살펴봐요`;
    let body =
      exact >= 0
        ? `${label}의 ‘${ganji}’는 태어난 ${POS[natalColumn]}의 두 글자와\n같아요. 원래 사주에 있던 관계를 이 시기의\n흐름과 함께 살펴봐요.`
        : same
          ? `${ganji}의 ${matched[0] === "stem" ? "윗글자" : "아랫글자"} ‘${g.ko}’${josa(g.ko, "은", "는")} ${POS[natalColumn]}의 ‘${g.ko}’와\n같아요. 원래 사주에 있던 ${NAME[g.element]} 기운이\n다시 더해지는 흐름으로 읽어요.`
          : `윗글자 ‘${c.stem.ko}’${josa(c.stem.ko, "은", "는")} ${NAME[c.stem.element]}, 아랫글자 ‘${c.branch.ko}’${josa(c.branch.ko, "은", "는")}\n${NAME[c.branch.element]} 기운이에요. 내 사주의 글자와\n이 시기의 관계를 함께 살펴봐요.`;
    if (!same && half >= 0) {
      const gi = groups.findIndex((group) => group.includes(natal.branch!.ko) && group.includes(c.branch.ko));
      title = `${groupElements[gi]} 기운이 ${natal.branch!.ko}${josa(natal.branch!.ko, "과", "와")} 짝을 이뤄요`;
      body = `${ganji}의 ‘${c.branch.ko}’${josa(c.branch.ko, "은", "는")} ${POS[natalColumn]}의 ‘${natal.branch!.ko}’와 짝을 이루는\n반합이에요. 겹치는 글자는 없지만, 이 시기에\n${groupElements[gi]} 기운이 모이는 흐름으로 읽어요.`;
    }
    return {
      id,
      heading: `${label}, ${ganji}의 흐름`,
      pillar: c,
      natalColumn,
      matched,
      ...pick(
        title,
        `${label} · ${ganji}(${c.stem.hanja}${c.branch.hanja})`,
        body,
        matched.map((row) => ({ column: natalColumn, row })),
      ),
    };
  };
  return {
    glyphs,
    items,
    relations,
    periods: {
      decade: map.decades.columns.map((c, i) =>
        period(
          c,
          `${c.label.replace("세", "")}–${Number(map.decades.columns[i + 1]?.label.replace("세", "") ?? Number(c.label.replace("세", "")) + 10) - 1}세`,
          `decade.${i}`,
        ),
      ),
      year: map.yearsMonths.years.columns.map((c, i) => period(c, c.label, `year.${i}`)),
      month: [...map.yearsMonths.months.columns].reverse().map((c, i) => period(c, c.label, `month.${i}`)),
    },
    current: {
      decade: map.decades.current,
      year: map.yearsMonths.years.current,
      month: map.yearsMonths.months.columns.length - 1 - map.yearsMonths.months.current,
    },
  };
}
