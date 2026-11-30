// 나의 은하계 예시 기록 (백엔드 연동 시 GET /api/records 로 교체)
// 오늘 이전 날짜에 예시 별·메모·대화를 깔아 두어 화면을 확인할 수 있게 함

import type { DayRecord } from "@/lib/store";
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

