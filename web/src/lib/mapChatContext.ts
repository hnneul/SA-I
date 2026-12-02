import type { MapChatContext } from "./sajuMap";

/** URL/요청의 맥락은 사용자 입력으로 취급하며 길이와 모양만 검사한다. */
export function parseMapChatContext(value: unknown): MapChatContext | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.title !== "string" || typeof v.summary !== "string" || typeof v.question !== "string" || typeof v.source !== "string") return null;
  if (!v.title.trim() || v.title.length > 120 || v.summary.length > 1800 || !v.question.trim() || v.question.length > 500 || v.source.length > 160) return null;
  return { title: v.title, summary: v.summary, question: v.question, source: v.source };
}
