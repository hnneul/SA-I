// npx jiti src/lib/server/sajuMapReading.check.ts
import assert from "node:assert/strict";
import { easyMapOf } from "./sajuMap";
import { presentEasyMap } from "./sajuMapPresentation";
import { traditionalMapOf } from "./sajuTable";
import { traditionalReadingOf } from "./sajuMapReading";
import { parseMapChatContext } from "../mapChatContext";
import type { SajuInput } from "./saju";

const input: SajuInput = { year: 2004, month: 3, day: 28, calendar: "solar", leapMonth: false, time: "16:00", birthPlace: "서울특별시", gender: "female" };
const p = { year: "을유", month: "을유", day: "병진", hour: "기해" };
const easy = presentEasyMap(easyMapOf(input, p, "2026-11-30").map);
assert.equal(easy.table.headline, "햇볕처럼 따뜻한 사람");
assert.ok(easy.table.columns.every((c) => c.top.reading && c.bottom.reading));
const ai = easyMapOf(input, p, "2026-11-30").map;
ai.flow.month.body = "최근 배운 것을 정리해요.\n작은 결과물 하나를 만들어 보세요.";
assert.equal(presentEasyMap(ai).flow.month.body, ai.flow.month.body, "AI 문구를 다시 덮지 않음");

const map = traditionalMapOf(input, p, new Date("2026-11-30T03:00:00Z"));
const reading = traditionalReadingOf(map);
assert.equal(Object.keys(reading.glyphs).length, 8);
assert.equal(reading.glyphs["1.stem"].title, "햇빛에 비유하는 불의 기운");
assert.equal(reading.items["hidden.1"].title, "진 안에는 을·계·무가 있어요");
assert.equal(reading.items["twelve.0"].title, "병이 해에서 만나는 단계, 절");
assert.equal(reading.items.gods.question, "내 사주의 십성은 무슨 뜻이야?");
assert.deepEqual(
  reading.relations.map((r) => r.id),
  ["support", "manage", "control", "express", "pair", "repeat"],
);
assert.deepEqual(reading.relations.find((r) => r.id === "repeat")!.highlights, [
  { column: 2, row: "branch" },
  { column: 3, row: "branch" },
]);
assert.ok(reading.periods.month.find((r) => r.pillar.branch.ko === "자")!.body.includes("반합"));

const unknown = { ...p, hour: null };
const un = traditionalReadingOf(traditionalMapOf({ ...input, time: null }, unknown, new Date("2026-11-30T03:00:00Z")));
assert.equal(un.glyphs["0.stem"], undefined);
assert.equal(un.items["hidden.0"], undefined);
for (const r of [...Object.values(un.glyphs), ...Object.values(un.items), ...un.relations, ...Object.values(un.periods).flat()]) {
  assert.ok(
    r.highlights.every((s) => s.column !== 0),
    "모르는 시간은 풀이 근거에서 제외",
  );
  assert.doesNotMatch(JSON.stringify(r), /undefined|NaN/);
}
const unEasy = presentEasyMap(easyMapOf({ ...input, time: null }, unknown, "2026-11-30").map);
assert.equal(unEasy.table.columns[0].top.reading, undefined);
assert.ok(unEasy.table.note);

for (const stem of "갑을병정무기경신임계") {
  const other = { ...p, day: stem + ("갑병무경임".includes(stem) ? "진" : "사") };
  const e = presentEasyMap(easyMapOf(input, other, "2026-11-30").map);
  const r = traditionalReadingOf(traditionalMapOf(input, other, new Date("2026-11-30T03:00:00Z")));
  assert.ok(e.table.headline && e.table.summary?.body, stem);
  assert.doesNotMatch(JSON.stringify({ e, r }), /undefined|NaN/);
}
assert.equal(parseMapChatContext({ title: "십성", summary: "예시", question: "무슨 뜻이야?", source: "십성" })?.title, "십성");
assert.equal(parseMapChatContext({ title: "십성", summary: "x".repeat(1801), question: "질문", source: "십성" }), null);
assert.equal(parseMapChatContext("잘못된 입력"), null);
console.log("sajuMapReading ok");
