import type { EasyMap } from "@/lib/sajuMap";
import type { MapHints } from "./sajuMap";

// 사주 맵 쉬운 버전 ③ 시기별 흐름 · ④ 생활 속의 내 사주 문구. 해석은 서버가 정해 넘기고 AI는 문장만 씀
// 양력 달마다 1번 만들어 saju.map 에 저장 (api/saju-map/easy)

const MODEL = "gpt-6-luna"; // fortune.ts 와 같은 모델

const SYSTEM = `너는 사주 캐릭터 앱 SA:I의 "나의 사주 맵" 문장 작성자다. 사용자는 사주를 처음 보는 10~20대다.

해석은 입력에 주어진 것만 쓴다. 오행 관계나 성격을 새로 추측하지 않는다.

항목:
- decade: 입력의 10년 구간 순서대로 3개. title은 "~하는 때"로 끝나는 15자 안팎 한 줄. body는 2문장, 문장 사이에 줄바꿈(\\n) 하나.
- year: 올해. title은 "~하는 해", body는 2문장(줄바꿈 하나).
- month: 이번 달. title은 "~하는 달", body는 2문장(줄바꿈 하나). 둘째 문장은 이번 달 해볼 만한 작은 행동.
- life.headline: 이번 달 나를 한마디로. "~하는 달"로 끝나고 12자 안팎, 중간에 줄바꿈(\\n) 하나.
- life.table: 내 사주(나를 돕는 쪽 중심)로 본 나의 평소 모습 한 문장, 25자 안팎.
- life.month: 이번 달 흐름에서 해볼 일 한 문장, 25자 안팎.
- life.todo: 이번 달 해볼 일. 오늘 바로 할 수 있는 구체적인 행동 2문장(줄바꿈 하나).

지킬 것:
- 존댓말 "~해요"체. 쉬운 말만 쓴다.
- 십성, 천간, 지지, 대운, 세운, 월운, 정인·편재 같은 용어를 쓰지 않는다. 오행은 나무·불·흙·쇠·물로만 쓴다. 간지 글자(병, 오 등)는 title·body에 쓰지 않는다.
- 합격·성공·돈·연애를 약속하지 않는다. "반드시", "액운", "큰일", "조심하지 않으면", "운이 나쁜" 같은 표현을 쓰지 않는다.
- 기운 탓으로 기분이나 성격을 단정하지 않는다.
- 의료·법률·투자 판단을 하지 않는다. 이모지를 쓰지 않는다.`;

const TB = { type: "object", additionalProperties: false, required: ["title", "body"], properties: { title: { type: "string" }, body: { type: "string" } } };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["decade", "year", "month", "life"],
  properties: {
    decade: { type: "array", items: TB },
    year: TB,
    month: TB,
    life: {
      type: "object",
      additionalProperties: false,
      required: ["headline", "table", "month", "todo"],
      properties: { headline: { type: "string" }, table: { type: "string" }, month: { type: "string" }, todo: { type: "string" } },
    },
  },
};

type TitleBody = { title: string; body: string };
export type MapText = { decade: TitleBody[]; year: TitleBody; month: TitleBody; life: { headline: string; table: string; month: string; todo: string } };

/** OpenAI 호출 1회 (크레딧 사용). 실패하면 throw */
export async function generateMapText(h: MapHints): Promise<MapText> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY 없음");
  const user = `나: ${h.me}
내 사주 글자: ${h.pillars}
${h.energy.join("\n") || "나를 돕는 쪽·힘을 쓰는 쪽: 없음"}

10년 구간:
${h.decade.join("\n")}

올해: ${h.year}
이번 달: ${h.month}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: user },
      ],
      response_format: { type: "json_schema", json_schema: { name: "saju_map", strict: true, schema: SCHEMA } },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`openai ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text: MapText = JSON.parse(data.choices[0].message.content);
  if (text.decade.length !== h.decade.length) throw new Error(`decade ${text.decade.length}개`);
  return text;
}

/** 템플릿으로 채운 map 위에 AI 문구를 덮어씀 */
export function withText(map: EasyMap, t: MapText): EasyMap {
  const [table, month] = map.life.rows;
  return {
    ...map,
    flow: {
      decade: { ...map.flow.decade, options: map.flow.decade.options.map((o, i) => ({ ...o, ...t.decade[i] })) },
      year: { ...map.flow.year, ...t.year },
      month: { ...map.flow.month, ...t.month },
    },
    life: {
      headline: t.life.headline,
      rows: [
        { ...table, text: t.life.table },
        { ...month, text: t.life.month },
      ],
      todo: { ...map.life.todo, body: t.life.todo },
    },
  };
}
