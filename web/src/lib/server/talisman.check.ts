// 부적 계산 확인: npx jiti src/lib/server/talisman.check.ts
import assert from "node:assert/strict";
import { calculateSaju, parseSajuInput } from "./saju";
import { talismanFor } from "./talisman";

// 노션 「오늘의 부적 기획」 4장 기준 예시: 하은, 2004-03-28 16:00 양력 서울 여성 → 병오일주
const r = calculateSaju(
  parseSajuInput({ year: 2004, month: 3, day: 28, calendar: "solar", time: "16:00", birthPlace: "서울특별시", gender: "female" }),
);
assert.equal(r.pillars.day, "병오");

const expected: [string, string, string, string][] = [
  ["2026-11-04", "임오", "water", "calm"],
  ["2026-11-05", "계미", "water", "focus"],
  ["2026-11-06", "갑신", "wood", "dream"],
  ["2026-11-07", "을유", "wood", "relation"],
  ["2026-11-08", "병술", "fire", "confidence"],
  ["2026-11-09", "정해", "fire", "growth"],
  ["2026-11-10", "무자", "earth", "happy"],
];
for (const [date, iljin, todayElement, talisman] of expected) {
  const t = talismanFor(r.pillars.day, date);
  assert.deepEqual([t.iljin, t.todayElement, t.talisman, t.myElement], [iljin, todayElement, talisman, "fire"], date);
}

// 일간 10개 모두 60일 안에 기본 부적 12종이 다 나옴
for (const stem of "갑을병정무기경신임계") {
  const seen = new Set<string>();
  for (let i = 0; i < 60; i++) seen.add(talismanFor(stem + "자", new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)).talisman);
  assert.equal(seen.size, 12, stem);
}
console.log("ok");
