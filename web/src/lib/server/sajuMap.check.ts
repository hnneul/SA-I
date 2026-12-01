// 사주 맵 01·02 확인: npx jiti src/lib/server/sajuMap.check.ts (예시는 docs/saju-map-relations.md 5장)
import assert from "node:assert/strict";
import { calculateSaju, parseSajuInput } from "./saju";
import { decadeOf, easyMapOf, easyTableAndEnergy } from "./sajuMap";
import { withText } from "./sajuMapAi";

type P = { year: string; month: string; day: string; hour: string | null };
const energy = (p: P) => easyTableAndEnergy(p).energy.map((e) => `${e.title}:${(e.from.me ? e.to : e.from).glyph}@${(e.from.me ? e.to : e.from).caption}`);

// 피그마 예시: 2004-03-28 16:00 → 갑신·정묘·병오·병신
const r = calculateSaju(parseSajuInput({ year: 2004, month: 3, day: 28, calendar: "solar", time: "16:00", birthPlace: "서울특별시", gender: "female" }));
assert.deepEqual(r.pillars, { year: "갑신", month: "정묘", day: "병오", hour: "병신" });
const m = easyTableAndEnergy(r.pillars);
assert.deepEqual(m.energy.map((e) => e.text), [
  "장작이 불을 살리듯,\n배운 것과 주변의 조언이 내 힘이 돼요.",
  "불에 달군 쇠로 도구를 만들듯,\n찾아온 기회를 내 손으로 성과로 바꿔요.",
]);
assert.deepEqual(energy(r.pillars), ["나를 돕는 쪽:묘(卯)@태어난 달 아랫칸", "내가 힘을 쓰는 쪽:신(申)@태어난 시간 아랫칸"]);
assert.equal(m.table.note, undefined);
assert.equal(m.table.columns.every((c) => c.top.detail && c.bottom.detail), true, "8칸 모두 누를 수 있음");
assert.deepEqual(m.table.columns[1].top.detail!.paragraphs[2], ["한마디로, 내 기본 기운은 ‘", "불", "’로 읽어요."]);
assert.deepEqual(m.table.columns[2].bottom.detail!.paragraphs[1], ["이 칸의 ‘묘’는 ", "나무", "이고,\n나와는 나를 돌보고 가르쳐 주는 사이예요."]);

// 시간 모름: 시간 두 칸 "?", 힘 쓰는 쪽은 해 아랫칸 申
const u = easyTableAndEnergy({ ...r.pillars, hour: null });
assert.deepEqual([u.table.columns[0].top, u.table.columns[0].bottom], [{ element: null, ko: "?" }, { element: null, ko: "?" }]);
assert.ok(u.table.note);
assert.deepEqual(energy({ ...r.pillars, hour: null })[1], "내가 힘을 쓰는 쪽:신(申)@태어난 해 아랫칸");

// 거리·동점 규칙 (관계없는 칸은 토·흙 글자로 채움)
assert.equal(energy({ hour: "갑술", day: "병술", month: "무묘", year: "무술" })[0], "나를 돕는 쪽:갑(甲)@태어난 시간 윗칸");
assert.equal(energy({ hour: "무인", day: "병술", month: "무묘", year: "무술" })[0], "나를 돕는 쪽:묘(卯)@태어난 달 아랫칸");
assert.equal(energy({ hour: "무신", day: "병술", month: "무유", year: "무술" })[0], "내가 힘을 쓰는 쪽:유(酉)@태어난 달 아랫칸");
assert.deepEqual(energy({ hour: "무오", day: "계유", month: "갑묘", year: "무오" }), ["나를 돕는 쪽:유(酉)@태어난 날 아랫칸", "내가 힘을 쓰는 쪽:오(午)@태어난 시간 아랫칸"]);
assert.equal(energy({ hour: "무술", day: "갑자", month: "임술", year: "무술" })[0], "나를 돕는 쪽:자(子)@태어난 날 아랫칸");

// 사전 2줄: 甲 → 丙 / 사전에 없으면 십성 기본 문구
assert.match(easyTableAndEnergy({ hour: "갑술", day: "병술", month: "무술", year: "무술" }).energy[0].text, /궁금한 걸 내 방식으로 파고들면서 힘을 얻어요/);
assert.equal(easyTableAndEnergy({ hour: "무술", day: "갑자", month: "임술", year: "무술" }).energy[0].text, "물을 머금은 나무가 자라듯,\n배운 것과 주변의 도움이 내 힘이 돼요.");

// 두 카드 모두 후보 없음 → 02 건너뜀
assert.deepEqual(easyTableAndEnergy({ hour: "병오", day: "병오", month: "병오", year: "병오" }).energy, []);

// 일간 10개 × 오행 조합 모두 문구가 비지 않음
for (const s of "갑을병정무기경신임계")
  for (const b of "자축인묘진사오미신유술해") {
    const x = easyTableAndEnergy({ hour: `갑${b}`, day: `${s}${b}`, month: `경${b}`, year: `임${b}` });
    for (const e of x.energy) assert.doesNotMatch(e.text, /undefined/, s + b);
    for (const c of x.table.columns) for (const cell of [c.top, c.bottom]) assert.doesNotMatch(JSON.stringify(cell), /undefined/, s + b);
  }

// 03 대운 구간: 2004-03-28 16:00 여자 → 역행, 대운수 8 (8병인 18을축 28갑자 … 98정사)
const her = parseSajuInput({ year: 2004, month: 3, day: 28, calendar: "solar", time: "16:00", birthPlace: "서울특별시", gender: "female" });
const ranges = (y: number) => {
  const d = decadeOf(her, y);
  return [d.label, d.options.map((o) => `${o.range} ${o.ganji}`).join(" / "), d.current];
};
assert.deepEqual(ranges(2026), ["18세 구간", "8–17세 병인(丙寅) / 18–27세 을축(乙丑) / 28–37세 갑자(甲子)", 1]); // 22세
assert.deepEqual(ranges(2012), ["8세 구간", "8–17세 병인(丙寅) / 18–27세 을축(乙丑) / 28–37세 갑자(甲子)", 0]); // 첫 구간
assert.deepEqual(ranges(2007), ["8세 구간", "8–17세 병인(丙寅) / 18–27세 을축(乙丑) / 28–37세 갑자(甲子)", 0]); // 첫 대운 전
assert.deepEqual(ranges(2110), ["98세 구간", "78–87세 기미(己未) / 88–97세 무오(戊午) / 98–107세 정사(丁巳)", 2]); // 마지막 구간
// 같은 생일 남자 → 순행, 대운수 2 (2무진 12기사 22경오): 22세는 경오 구간
assert.deepEqual(decadeOf({ ...her, gender: "male" }, 2026).options.map((o) => `${o.range} ${o.ganji}`), ["12–21세 기사(己巳)", "22–31세 경오(庚午)", "32–41세 신미(辛未)"]);
// 음력 입력은 양력 연도로 나이 계산 (음력 2003-12-20 = 양력 2004-02-10)
assert.equal(decadeOf({ ...her, calendar: "lunar", year: 2003, month: 12, day: 20 }, 2026).options.length, 3);

// 03 올해·이번 달 (피그마: 2026 병오, 11월 기해) · 달이 바뀌면 월운도 바뀜 (12월 경자)
const full = easyMapOf(her, r.pillars, "2026-11-30");
assert.deepEqual([full.map.flow.year.label, full.map.flow.year.ko, full.map.flow.year.hanja, full.map.flow.year.element], ["2026년", "병오", "丙午", "fire"]);
assert.deepEqual([full.map.flow.month.label, full.map.flow.month.ko, full.map.flow.month.element], ["11월", "기해", "earth"]);
assert.equal(easyMapOf(her, r.pillars, "2026-12-01").map.flow.month.ko, "경자");
// AI 없이도 ③·④ 문구가 다 차 있음, 04 태그
assert.equal(full.map.flow.decade.options.every((o) => o.title && o.body), true);
assert.deepEqual(full.map.life.rows.map((x) => x.tag), ["묘(卯) → 병(丙)", "기해(己亥)"]);
assert.doesNotMatch(JSON.stringify(full), /undefined/);
assert.match(full.hints.decade[1], /^18–27세 을축\(乙丑\) \(지금\)/);
// 시간 모름: AI에 시간 글자를 넘기지 않음 / 돕는 쪽이 없으면 「나」 글자를 태그로
assert.doesNotMatch(easyMapOf(her, { ...r.pillars, hour: null }, "2026-11-30").hints.pillars, /태어난 시간/);
assert.equal(easyMapOf(her, { hour: "병오", day: "병오", month: "병오", year: "병오" }, "2026-11-30").map.life.rows[0].tag, "병(丙)");
// AI 문구 덮어쓰기: 글자·태그는 그대로
const tb = { title: "T", body: "B" };
const w = withText(full.map, { decade: [tb, tb, tb], year: tb, month: tb, life: { headline: "H", table: "a", month: "b", todo: "c" } });
assert.deepEqual([w.flow.decade.options[1].ganji, w.flow.decade.options[1].title, w.flow.month.ko, w.flow.month.body], ["을축(乙丑)", "T", "기해", "B"]);
assert.deepEqual([w.life.headline, w.life.rows[1].tag, w.life.rows[1].text, w.life.todo.title, w.life.todo.body], ["H", "기해(己亥)", "b", "이번 달 해볼 일", "c"]);

console.log("ok");
