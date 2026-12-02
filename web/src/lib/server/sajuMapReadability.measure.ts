// 사주 맵 문구 쉬움 측정 (자체 측정): npx jiti src/lib/server/sajuMapReadability.measure.ts
// 같은 사주로 전통표(전통 용어 방식)와 쉬운 버전을 만들어 화면 글자 속 전문용어·한자·문장 길이를 센다.
// 쉬운 버전 ③·④는 AI 대신 템플릿 문구 (AI 호출 없음).
import { calculateSaju, parseSajuInput } from "./saju";
import { easyMapOf } from "./sajuMap";
import { presentEasyMap } from "./sajuMapPresentation";
import { traditionalMapOf } from "./sajuTable";
import { traditionalReadingOf } from "./sajuMapReading";

// ponytail: 용어 목록은 손으로 고름. 한 글자 12운성(병·사·묘·절·태·양·쇠)은 간지 글자와 겹쳐 뺌
const TERMS = [
  ..."비견 겁재 식신 상관 편재 정재 편관 정관 편인 정인".split(" "),
  ..."장생 목욕 관대 건록 제왕".split(" "),
  ..."역마살 도화살 화개살 양인살 백호살 괴강살 귀문관살 겁살 재살 천살 지살 년살 월살 망신살 장성살 반안살 육해살".split(" "),
  ..."천을귀인 태극귀인 문창귀인 공망".split(" "),
  ..."지장간 십성 신살 12운성 십이운성 일간 일주 월주 연주 시주 대운 세운 월운 천간 지지 육합 삼합 반합 자형 오행 월령 궁성 절기".split(" "),
].sort((a, b) => b.length - a.length); // 긴 용어 먼저 (귀문관살 → 관살 중복 방지)
const TERM_RE = new RegExp(TERMS.join("|"), "g");

function texts(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") {
    if (/[가-힣一-鿿]/.test(v)) out.push(v);
  } else if (Array.isArray(v)) v.forEach((x) => texts(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => texts(x, out));
  return out;
}

function measure(strings: string[]) {
  const all = strings.join("\n");
  const terms = all.match(TERM_RE) ?? [];
  // 표 칸 이름(「비견」 등)을 빼려고 「~요」로 끝나는 풀이 문장만 셈
  const sentences = all.split(/[.?!\n]+/).map((s) => s.trim()).filter((s) => s.endsWith("요"));
  const chars = all.replace(/\s/g, "").length;
  return {
    chars,
    terms: terms.length,
    kinds: new Set(terms).size,
    hanja: (all.match(/[一-鿿]/g) ?? []).length,
    sentence: sentences.reduce((s, x) => s + x.replace(/\s/g, "").length, 0) / sentences.length,
    per1000: (terms.length / chars) * 1000,
  };
}

// 1985~2006년생 30명, 날짜·시간을 고르게 흩음 (성별 번갈아)
const samples = Array.from({ length: 30 }, (_, i) => ({
  year: 1985 + ((i * 7) % 22),
  month: 1 + ((i * 5) % 12),
  day: 1 + ((i * 11) % 28),
  calendar: "solar" as const,
  time: `${String((i * 5) % 24).padStart(2, "0")}:30`,
  birthPlace: "서울특별시",
  gender: i % 2 ? ("male" as const) : ("female" as const),
}));

const rows = { 전통표: [] as ReturnType<typeof measure>[], 쉬운버전: [] as ReturnType<typeof measure>[] };
for (const s of samples) {
  const input = parseSajuInput(s);
  const { pillars } = calculateSaju(input);
  const t = traditionalMapOf(input, pillars, new Date("2026-12-01T03:00:00Z"));
  rows.전통표.push(measure(texts({ ...t, reading: traditionalReadingOf(t) })));
  rows.쉬운버전.push(measure(texts(presentEasyMap(easyMapOf(input, pillars, "2026-12-01").map))));
}

const avg = (xs: ReturnType<typeof measure>[], k: keyof ReturnType<typeof measure>) => (xs.reduce((s, x) => s + x[k], 0) / xs.length).toFixed(1);
console.log(`사주 ${samples.length}개 평균`);
console.log("항목\t전통표\t쉬운버전");
for (const [k, label] of [
  ["chars", "글자 수(공백 제외)"],
  ["terms", "전문용어 등장 수"],
  ["kinds", "전문용어 종류"],
  ["per1000", "1000자당 전문용어"],
  ["hanja", "한자 글자 수"],
  ["sentence", "평균 문장 길이(자)"],
] as const)
  console.log(`${label}\t${avg(rows.전통표, k)}\t${avg(rows.쉬운버전, k)}`);
