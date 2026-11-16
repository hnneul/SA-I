// 사주 계산 확인: npx jiti src/lib/server/saju.check.ts
import assert from "node:assert/strict";
import { calculateSaju, parseSajuInput } from "./saju";

const base = { year: 2000, month: 1, day: 1, calendar: "solar", leapMonth: false, time: null, birthPlace: "서울특별시", gender: "female" };

// 2000-01-01 = 기묘년 병자월 무오일, 시간 모름 → 시주 없이 6글자로 오행 셈
const r = calculateSaju(parseSajuInput(base));
assert.deepEqual(r.pillars, { year: "기묘", month: "병자", day: "무오", hour: null });
assert.deepEqual(r.elements, { wood: 1, fire: 2, earth: 2, metal: 0, water: 1 });
assert.deepEqual(r.character, { zodiac: "horse", element: "earth" }); // 무오일주 → 오(말) + 무토

// 시간을 넣으면 8글자
const t = calculateSaju(parseSajuInput({ ...base, time: "14:30", birthPlace: "경기도 수원시" }));
assert.ok(t.pillars.hour);
assert.equal(Object.values(t.elements).reduce((a, b) => a + b), 8);

// 음력도 계산됨
calculateSaju(parseSajuInput({ ...base, calendar: "lunar", month: 8, day: 15 }));

// 잘못된 입력은 RangeError (→ 400)
for (const bad of [
  { ...base, month: 2, day: 30 },
  { ...base, year: 1899 },
  { ...base, year: new Date().getFullYear(), month: 12, day: 31 },
  { ...base, time: "25:00" },
  { ...base, birthPlace: "도쿄" },
  { ...base, gender: "x" },
]) assert.throws(() => parseSajuInput(bad), RangeError);

console.log("saju check ok");
