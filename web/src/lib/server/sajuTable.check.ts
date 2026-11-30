// 사주 맵 전통표 확인: npx jiti src/lib/server/sajuTable.check.ts
import assert from "node:assert/strict";
import { calculateSaju, parseSajuInput } from "./saju";
import { traditionalMapOf } from "./sajuTable";

const now = new Date("2026-11-30T03:00:00Z"); // 한국 2026-11-30 정오 (입동 뒤 → 기해월)

// 피그마 예시: 2004-03-28 16:00 여자 → 갑신·정묘·병오·병신
const input = parseSajuInput({ year: 2004, month: 3, day: 28, calendar: "solar", time: "16:00", birthPlace: "서울특별시", gender: "female" });
const r = calculateSaju(input);
const t = traditionalMapOf(input, r.pillars, now);

assert.equal(t.table.ilju, "병오일주 丙午");
assert.deepEqual(t.table.pillars.map((p) => [p.name, p.stemGod, p.branchGod, p.hidden, p.twelve, p.sinsal]), [
  ["시주", "비견", "편재", "무, 임, 경", "병", "지살"],
  ["일주", "비견", "겁재", "병, 기, 정", "제왕", "재살"],
  ["월주", "겁재", "정인", "갑, 을", "목욕", "육해살"],
  ["연주", "편인", "편재", "무, 임, 경", "병", "역마살"],
]);
assert.equal(t.roles.title, "‘신’과 ‘묘’는 무슨 뜻일까?");
assert.deepEqual(t.roles.chain.map((c) => c.ko), ["묘", "병", "신"]);
assert.equal(t.relations.title, "표에 두 번 나온 ‘신’");
assert.deepEqual(t.relations.sinsal.rows.map((x) => x.text), ["문창귀인, 역마살", "양인살", "태극귀인, 도화살, 공망", "문창귀인, 역마살"]);
assert.equal(t.relations.palaces.highlight, 2, "22세 → 청년운(월주)");
assert.deepEqual(t.balance.elements.items.map((x) => x.percent), [25, 50, 0, 25, 0]);
assert.equal(t.balance.cards[0].body, "사주표의 여덟 글자 중 네 글자라 50%예요.\n흙, 물 기운은 표에 없어요.");
assert.equal(t.balance.gods.items.reduce((s, x) => s + x.percent, 0).toFixed(0), "100");
assert.equal(t.decades.columns[t.decades.current].label, "18세");
assert.deepEqual([t.yearsMonths.years.columns[2].label, t.yearsMonths.years.note], ["2026년", "태어난 날에도 ‘병오’가 있어요."]);
assert.deepEqual([t.yearsMonths.months.columns[t.yearsMonths.months.current].label, t.yearsMonths.months.note], ["11월", "입동(11월 7일)부터 ‘기해’월이에요."]);
assert.equal(t.yearsMonths.months.columns.length, 12);

// 소한 전(1월 3일)은 지난해 12월(대설), 세운도 지난해
const jan = traditionalMapOf(input, r.pillars, new Date("2027-01-03T03:00:00Z"));
assert.equal(jan.yearsMonths.months.columns[jan.yearsMonths.months.current].label, "12월");
assert.equal(jan.yearsMonths.years.columns[2].label, "2026년");
// 입춘 전(2월 1일)은 1월(축월), 세운은 아직 지난해
const feb = traditionalMapOf(input, r.pillars, new Date("2027-02-01T03:00:00Z"));
assert.equal(feb.yearsMonths.months.columns[feb.yearsMonths.months.current].label, "1월");
assert.equal(feb.yearsMonths.years.columns[2].label, "2026년");

// 시간 모름: 시주 칸 비움, 여섯 글자로 셈
const noTime = { ...input, time: null };
const u = traditionalMapOf(noTime, calculateSaju(noTime).pillars, now);
assert.equal(u.table.pillars[0].stem, null);
assert.equal(u.table.howTo.length, 4);
assert.equal(u.relations.sinsal.rows.length, 3);
assert.equal(u.balance.cards[0].body.startsWith("사주표의 여섯 글자 중"), true);

// 관계·12신살: 기존 목업 사주 (기해·병진·을유·을유)
const mock = traditionalMapOf(input, { hour: "기해", day: "병진", month: "을유", year: "을유" }, now);
assert.deepEqual(mock.table.pillars.map((p) => [p.twelve, p.sinsal]), [["절", "역마살"], ["관대", "천살"], ["사", "장성살"], ["사", "년살"]]);
assert.equal(mock.relations.title, "표에 두 번 나온 ‘유’");
assert.deepEqual(mock.relations.card.body.split("\n"), ["‘진’과 ‘유’는 한 짝이에요(육합).", "달과 해에 같은 ‘유’가 나와요(자형).", "달과 해에 같은 ‘을’이 나와요."]);

console.log("sajuTable ok");
