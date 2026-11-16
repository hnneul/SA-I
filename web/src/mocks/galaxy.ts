// 나의 은하계 예시 기록 (백엔드 연동 시 GET /api/records 로 교체)
// 오늘 이전 날짜에 예시 별·메모·대화를 깔아 두어 화면을 확인할 수 있게 함

import type { DayRecord, SavedChat } from "@/lib/store";
import { talismanForDate } from "./talisman";

const MEMOS = ["비 와서 편의점에서 우산 샀다", "", "카페에서 과제 끝냈다", "오늘 방 청소 다 했다", "", "버스 놓쳐서 걸어왔다", "", "", "친구랑 오랜만에 통화했다", "", "", "점심에 산책을 했다", "", ""];

const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** 어제부터 40일 전까지의 예시 기록. 9일에 한 번은 부적을 뽑지 않은 날 */
export function mockDays(today = new Date()): Record<string, DayRecord> {
  const out: Record<string, DayRecord> = {};
  for (let i = 1; i <= 40; i++) {
    if (i % 9 === 6) continue;
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = keyOf(d);
    const memo = MEMOS[(i - 1) % MEMOS.length];
    out[key] = {
      talisman: talismanForDate(key),
      saved: true,
      ...(memo ? { memo: { text: memo, at: `${key}T21:41:00` } } : {}),
    };
  }
  return out;
}

const ago = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return keyOf(d);
};

export function mockChats(): SavedChat[] {
  const greet = "안녕! 요즘 제일 신경 쓰이는 게 뭐야? 아래에서 골라도 되고, 하고 싶은 말을 편하게 적어도 돼.";
  const make = (id: string, title: string, n: number, replies: string[]): SavedChat => ({
    id,
    title,
    date: ago(n),
    messages: [
      { from: "bot", text: greet, date: ago(n) },
      { from: "me", text: title, date: ago(n) },
      ...replies.map((r) => ({ from: "bot" as const, text: r, date: ago(n) })),
    ],
  });
  return [
    make("sample-1", "요즘 연애운은 어때?", 7, [
      "지금은 천천히 알아가는 시기야. 넌 마음을 바로 꺼내는 편이라 상대 속도를 기다리기 어려울 수 있어. 네 사주엔 쉬어 가는 물 기운이 비어 있거든.",
      "이번 주엔 먼저 가볍게 안부를 건네 봐.",
    ]),
    make("sample-2", "이직 고민이 있어", 9, ["많이 고민되겠다. 지금 일에서 버거운 점과 좋은 점을 세 개씩 적어 볼래?"]),
    make("sample-3", "그냥 털어놓고 싶은 게 있어", 14, ["응, 천천히 말해 줘. 다 들을게."]),
    make("sample-4", "친구랑 싸웠는데 어떡하지", 22, ["많이 속상했겠다. 하고 싶은 말을 한 문장으로 먼저 적어 보자."]),
    make("sample-5", "내 사주에 물 기운이 왜 없어?", 33, ["태어난 계절과 시간에 불 기운이 많아서 물 기운이 상대적으로 비어 있어. 쉬는 시간을 일부러 챙기면 좋아."]),
  ];
}
