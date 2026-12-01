// 부적 계산 확인: npx jiti src/lib/server/talisman.check.ts
import assert from "node:assert/strict";
import { calculateSaju, parseSajuInput } from "./saju";
import { talismanFor } from "./talisman";

// 노션 「오늘의 부적 기획」 4장 기준 예시: 하은, 2004-03-28 16:00 양력 서울 여성 → 병오일주
const r = calculateSaju(
  parseSajuInput({ year: 2004, month: 3, day: 28, calendar: "solar", time: "16:00", birthPlace: "서울특별시", gender: "female" }),
);
assert.equal(r.pillars.day, "병오");

// 기록 없는 첫날은 후보의 기본(첫 번째)
const expected: [string, string, string, string][] = [
  ["2026-11-04", "임오", "water", "calm"],
  ["2026-11-05", "계미", "water", "focus"],
  ["2026-11-06", "갑신", "wood", "health"],
  ["2026-11-07", "을유", "wood", "relation"],
  ["2026-11-08", "병술", "fire", "fresh"],
  ["2026-11-09", "정해", "fire", "growth"],
  ["2026-11-10", "무자", "earth", "happy"],
];
for (const [date, iljin, todayElement, talisman] of expected) {
  const t = talismanFor(r.pillars.day, date);
  assert.deepEqual([t.iljin, t.todayElement, t.talisman, t.myElement], [iljin, todayElement, talisman, "fire"], date);
}

// 일간 10개 모두, 매일 뽑는 사람 기준 1년: 9일 안에 같은 부적 없음, 14종 다 나옴, 10·20·30일 주기로 같은 순서가 되풀이되지 않음
const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
for (const stem of "갑을병정무기경신임계") {
  const seq: string[] = [];
  for (let i = 0; i < 365; i++) seq.push(talismanFor(stem + "자", day(i), seq.slice(-30).reverse()).talisman);
  for (let i = 1; i < seq.length; i++) assert.ok(!seq.slice(Math.max(0, i - 9), i).includes(seq[i]), `${stem} ${day(i)}`);
  assert.equal(new Set(seq).size, 14, stem);
  for (const period of [10, 20, 30]) assert.ok(seq.some((t, i) => i >= period && t !== seq[i - period]), `${stem} ${period}일 주기`);
}
console.log("ok");
