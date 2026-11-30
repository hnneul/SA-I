import type { TenGod } from "manseryeok";
import type { ElementKey } from "@/lib/sajuMap";
import { TALISMANS, type TalismanId } from "@/mocks/talisman";

// F-18 오늘의 운세 상세: 서버가 계산한 값(십성·오행·부적)을 AI가 짧은 문장으로 풀어 씀
// 분야별 배지(연애·일·돈·컨디션)는 뺌: 산출 규칙이 없어 AI가 임의로 고르게 되고 예언처럼 읽힘 (회의 필요)
// 해석은 서버가 정해서 넘기고, AI는 문장만 씀 (낮은 등급 모델이 해석을 틀리지 않게)

const MODEL = "gpt-6-luna"; // 2026-11-17 nano·luna·gpt-5-mini 비교 후 선택

export type Fortune = {
  reason: string; // 이 부적이 나온 이유 (2문장)
  characterSays: string; // 캐릭터 한마디 (반말)
  step: string; // 오늘의 한 걸음
  rest: string; // 오늘은 쉬어 가요
};

const KO: Record<ElementKey, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };

// 십성 → 쉬운 해석 (화면에 십성 용어는 안 씀)
const MEANING: Record<TenGod, string> = {
  비견: "나와 같은 기운이 들어와 내 힘이 단단해지는 날. 스스로를 믿고 움직이기 좋음",
  겁재: "나와 닮았지만 결이 다른 기운이 들어오는 날. 주변 자극 속에서 한 뼘 자라기 좋음",
  식신: "내 기운을 편하게 풀어내는 날. 즐거움과 여유를 나누기 좋음",
  상관: "내 생각과 바람을 밖으로 꺼내고 싶어지는 날. 표현과 새 시도에 마음이 감",
  편재: "평소와 다른 기회와 움직임이 많은 날. 새 제안에 귀 기울이기 좋음",
  정재: "차근차근 챙기고 관리하기 좋은 날. 작은 정리가 도움이 됨",
  편관: "긴장과 해야 할 일이 몰릴 수 있는 날. 속도를 늦추고 마음을 고르기 좋음",
  정관: "규칙과 책임에 마음이 모이는 날. 중요한 일 하나에 집중하기 좋음",
  편인: "생각과 상상이 깊어지는 날. 몸과 마음을 돌보는 시간이 필요함",
  정인: "나를 북돋아 주는 기운이 들어오는 날. 도움을 주고받거나 배우기 좋음",
};

// 오늘 천간 오행이 내 오행과 어떤 관계인지 (십성 묶음으로 정해짐)
const RELATION: Record<TenGod, (my: string, today: string) => string> = {
  비견: (m) => `오늘도 ${m} 기운이라 내 기운과 같은 결`,
  겁재: (m) => `오늘도 ${m} 기운이라 내 기운과 같은 결`,
  식신: (m, t) => `내 ${m} 기운이 오늘의 ${t} 기운을 키워 줌`,
  상관: (m, t) => `내 ${m} 기운이 오늘의 ${t} 기운을 키워 줌`,
  편재: (m, t) => `내 ${m} 기운이 오늘의 ${t} 기운을 다룸`,
  정재: (m, t) => `내 ${m} 기운이 오늘의 ${t} 기운을 다룸`,
  편관: (m, t) => `오늘의 ${t} 기운이 내 ${m} 기운을 다듬음`,
  정관: (m, t) => `오늘의 ${t} 기운이 내 ${m} 기운을 다듬음`,
  편인: (m, t) => `오늘의 ${t} 기운이 내 ${m} 기운을 북돋움`,
  정인: (m, t) => `오늘의 ${t} 기운이 내 ${m} 기운을 북돋움`,
};

const system = (character: string) => `너는 사주 캐릭터 앱 SA:I의 "오늘의 운세" 문장 작성자다.
사용자의 캐릭터 이름은 "${character}"이고, characterSays는 ${character}가 사용자에게 건네는 말이다.

해석은 입력에 주어진 것만 쓴다. 오행 관계를 새로 추측하지 않는다.

항목:
- reason: "이 부적이 나온 이유". 정확히 2문장, 존댓말 "~해요"체. 첫 문장은 오늘의 기운과 나의 기운의 관계, 둘째 문장은 그래서 이 부적이 어울리는 이유.
- characterSays: ${character}의 반말 한마디, 25자 이내. 다정하고 가볍게. 사용자 이름이나 "${character}"를 부르지 않는다.
- step: 오늘 해 보면 좋은 작은 행동 하나. 12자 이내 명사형 (예: "10분 산책하기", "고마운 사람에게 안부").
- rest: 오늘은 줄이거나 미루면 좋은 행동 하나. 12자 이내 명사형 (예: "한 번에 다 끝내기", "충동 결제"). 하면 좋은 일을 쓰지 않는다.

지킬 것:
- 십성, 천간, 지지, 일진 같은 용어를 쓰지 않는다. 오행은 나무·불·흙·쇠·물로만 쓴다.
- 합격·성공·돈을 약속하지 않는다. "반드시", "액운", "큰일", "조심하지 않으면" 같은 표현을 쓰지 않는다.
- 기운 탓으로 기분을 단정하지 않는다 (예: "물 기운이라 불안해요" 금지).
- 부적은 나쁜 일을 막는 물건이 아니라 오늘을 정리해 주는 카드다.
- 의료·법률·투자 판단을 하지 않는다. 이모지를 쓰지 않는다.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reason", "characterSays", "step", "rest"],
  properties: {
    reason: { type: "string" },
    characterSays: { type: "string" },
    step: { type: "string" },
    rest: { type: "string" },
  },
};

export type FortuneInput = {
  tenGod: TenGod;
  talisman: TalismanId;
  myElement: ElementKey;
  todayElement: ElementKey;
  elements: Record<ElementKey, number>; // 사주 오행 개수
  character: string;
};

/** OpenAI 호출 1회 (크레딧 사용). 실패하면 throw */
export async function generateFortune(i: FortuneInput): Promise<Fortune> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY 없음");
  const my = KO[i.myElement];
  const today = KO[i.todayElement];
  const t = TALISMANS[i.talisman];
  const user = `나의 기운: ${my}
오늘의 기운: ${today}
관계: ${RELATION[i.tenGod](my, today)}
오늘의 해석: ${MEANING[i.tenGod]}
내 사주 오행 개수: ${Object.entries(i.elements).map(([k, v]) => `${KO[k as ElementKey]} ${v}`).join(", ")}
오늘의 부적: ${t.name} ("${t.headline}" / "${t.tip}")`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: "low", // luna는 minimal 미지원
      messages: [
        { role: "system", content: system(i.character) },
        { role: "user", content: user },
      ],
      response_format: { type: "json_schema", json_schema: { name: "fortune", strict: true, schema: SCHEMA } },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`openai ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}
