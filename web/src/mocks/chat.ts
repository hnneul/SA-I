// AI 오라클 챗 임시 답변 (백엔드 연동 시 API 호출로 교체)

export const RECOMMENDED = [
  "요즘 연애운은 어때?",
  "요즘 회사 일이 버거운데 이직을 할지 좀 더 버텨 볼지 모르겠어",
  "친구랑 자꾸 부딪히는 이유가 뭘까?",
];

export const GREETING = "안녕! 요즘 제일 신경 쓰이는 게 뭐야? 아래에서 골라도 되고, 하고 싶은 말을 편하게 적어도 돼.";

const REPLIES: Record<string, string[]> = {
  "요즘 연애운은 어때?": [
    "지금은 천천히 알아가는 시기야. 넌 마음을 바로 꺼내는 편이라 상대 속도를 기다리기 어려울 수 있어. 네 사주엔 쉬어 가는 물 기운이 비어 있거든.",
    "이번 주엔 먼저 가볍게 안부를 건네 봐.",
  ],
  "요즘 회사 일이 버거운데 이직을 할지 좀 더 버텨 볼지 모르겠어": [
    "많이 지쳤구나. 네 사주는 불 기운이 강해서, 하고 싶은 걸 마음껏 펼칠 수 있는 곳에서 힘이 나는 편이야.",
    "당장 결정하기보다, 지금 일에서 버거운 점과 좋은 점을 세 개씩만 적어 볼래? 그다음에 같이 정리해 보자.",
  ],
  "친구랑 자꾸 부딪히는 이유가 뭘까?": [
    "너는 생각을 바로 말로 꺼내는 편이라, 천천히 생각하는 친구에겐 조금 빠르게 느껴질 수 있어.",
    "다음엔 말하기 전에 '너는 어떻게 생각해?' 하고 한 번 물어봐 줘.",
  ],
};

const DEFAULT = [
  "그랬구나. 이야기해 줘서 고마워.",
  "조금 더 들려줄래? 어떤 순간에 그런 마음이 드는지 같이 정리해 보자.",
];

export async function askOracle(message: string): Promise<string[]> {
  await new Promise((r) => setTimeout(r, 900));
  // 끝의 물음표·띄어쓰기가 달라도 같은 질문으로 봄
  const norm = (t: string) => t.replace(/[\s?？!.]+$/g, "").trim();
  const key = Object.keys(REPLIES).find((k) => norm(k) === norm(message));
  return key ? REPLIES[key] : DEFAULT;
}

/** 저장한 대화를 이어서 열면 캐릭터가 먼저 건네는 말 (실제로는 지난 대화를 바탕으로 AI가 만듦) */
export function followUp(title: string, date: string) {
  const diff = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
  const when = diff <= 1 ? "어제" : diff < 7 ? `${diff}일 전에` : "지난번에";
  const topic = title.replace(/[?？!.]+$/, "");
  return `${when} '${topic}' 얘기했었지. 그 뒤로 어땠어?`;
}
