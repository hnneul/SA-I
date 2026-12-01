import type { TenGod } from "manseryeok";
import type { ElementKey } from "@/lib/sajuMap";
import { TALISMANS, type TalismanId } from "@/mocks/talisman";

// 부적 공개의 「이 부적이 나온 이유 보기」 문장: 서버가 계산한 값(십성·오행·부적)을 AI가 2문장으로 풀어 씀
// 피그마에 운세 상세 화면이 없어 이유(reason)만 만듦
// 해석은 서버가 정해서 넘기고, AI는 문장만 씀 (낮은 등급 모델이 해석을 틀리지 않게)

const MODEL = "gpt-6-luna"; // 2026-11-17 nano·luna·gpt-5-mini 비교 후 선택

export type Fortune = {
  reason: string; // 이 부적이 나온 이유 (2문장)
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

const SYSTEM = `너는 사주 캐릭터 앱 SA:I의 "부적이 나온 이유" 문장 작성자다.

해석은 입력에 주어진 것만 쓴다. 오행 관계를 새로 추측하지 않는다.

항목:
- reason: "캐릭터가 이 부적을 고른 이유". 4문장 이내, 쉬운 존댓말 "~해요"체. 순서: 오늘의 기운과 내 기운의 관계와 그래서 어떤 날인지 → 그래서 이 부적을 골랐다는 말 → 오늘 해 볼 일 하나.
- 기운 이름(나무·불·흙·쇠·물)은 화면 칩에 따로 나오므로 본문에 쓰지 않는다. "오늘의 기운", "내 기운"으로만 부른다.
- 부적을 고른 주체(캐릭터 이름)는 쓰지 않는다 (예: "그래서 마음 평안 부적을 골랐어요.").
- 예시: "오늘의 기운이 내 기운을 식혀 줘서 마음이 차분해지는 날이에요. 그래서 마음 평안 부적을 골랐어요. 급하게 정하기보다 잠깐 쉬어 가 보세요."

지킬 것:
- 십성, 천간, 지지, 일진, 오행 같은 용어를 쓰지 않는다.
- 합격·성공·돈을 약속하지 않는다. "반드시", "액운", "큰일", "조심하지 않으면" 같은 표현을 쓰지 않는다.
- 기운 탓으로 기분을 단정하지 않는다 (예: "물 기운이라 불안해요" 금지).
- 부적은 나쁜 일을 막는 물건이 아니라 오늘을 정리해 주는 카드다.
- 의료·법률·투자 판단을 하지 않는다. 이모지를 쓰지 않는다.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reason"],
  properties: { reason: { type: "string" } },
};

export type FortuneInput = {
  tenGod: TenGod;
  talisman: TalismanId;
  myElement: ElementKey;
  todayElement: ElementKey;
  elements: Record<ElementKey, number>; // 사주 오행 개수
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
        { role: "system", content: SYSTEM },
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
