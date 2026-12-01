// 07 챗 · 07-B 공감 → 안전 확인 → 도움 연결. 서버(답변 정하기)와 화면(선택지·카드)이 같이 씀
// ask 02 생각 확인 질문(선택지) · risk 04 위험 확인 질문(선택지) · counsel 05 상담 카드 · emergency 06 긴급 카드 · victim 폭력 피해 카드
// self는 007 이전에 저장된 상담 카드 (counsel로 보여 줌)
export type Crisis = "ask" | "risk" | "counsel" | "emergency" | "victim" | "self" | null;

export const CHOICES: Partial<Record<NonNullable<Crisis>, string[]>> = {
  ask: ["그런 생각이 있어", "그런 생각은 아니야", "잘 모르겠어"],
  risk: ["이미 다쳤거나 곧 해칠 것 같아", "지금 당장은 아니야", "판단하기 어려워"],
};
