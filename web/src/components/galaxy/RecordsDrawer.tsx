"use client";

import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import { CloseIcon, ScrollIcon } from "@/components/icons";
import { fetchRecords, parseKey } from "@/lib/records";
import { todayKey, type DayRecord } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

type Props = {
  open: boolean;
  onClose: () => void;
  days: Record<string, DayRecord>;
  /** 흰 화면으로 넘어갈 때 은하계가 서서히 바뀌도록 이동을 맡김 */
  onNavigate?: (href: string) => void;
};

/** "2026년 12월"로 묶기 */
function byMonth(keys: string[]) {
  const out: { month: string; keys: string[] }[] = [];
  for (const k of keys) {
    const d = parseKey(k);
    const m = `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
    const last = out[out.length - 1];
    if (last?.month === m) last.keys.push(k);
    else out.push({ month: m, keys: [k] });
  }
  return out;
}

// 피그마 Glass 효과(빛 -45°): 옅은 바탕 + 뒤 흐림 + 왼쪽 위 밝은 테두리, 오른쪽 아래 옅은 테두리
const glass =
  "bg-[#232323]/20 shadow-[inset_1px_1px_0_rgba(255,255,255,0.45),inset_-1px_-1px_0_rgba(255,255,255,0.12)] backdrop-blur-[4px]";

// 기록 모아보기 (Figma v4): 은하계 오른쪽에서 열림. 오늘의 조각(부적을 저장한 날) 목록
export default function RecordsDrawer({ open, onClose, days, onNavigate }: Props) {
  const go = (href: string) => (e: React.MouseEvent) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!open) return;
    // 기록 API를 불러오는 동안 회색 칸, 실패하면 다시 불러오기. 받은 기록은 이 기기 상태(days)에 합쳐짐
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetchRecords()
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open, retry]);

  if (!open) return null;
  const today = todayKey();
  const keys = Object.keys(days)
    .filter((k) => days[k].saved)
    .sort()
    .reverse();

  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-app">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/56 animate-[fade-in_.2s_ease-out]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="기록 모아보기"
        className={`absolute inset-y-0 right-0 flex w-[80%] flex-col overflow-y-auto rounded-l-[16px] border-l bg-[#15212e]/75 px-4 pt-[18px] pb-10 text-white animate-[fade-in_.2s_ease-out] ${failed ? "border-[#404040]" : "border-[#172f52] shadow-[0_-20px_43px_rgba(255,255,255,0.25)]"}`}
      >
        <div className="flex items-start px-1">
          <div className="flex-1">
            <h2 className="text-[18px] font-bold text-logo">기록 모아보기</h2>
            <p className="mt-0.5 text-[12px] text-white/85">하루하루가 모여 나만의 밤하늘이 돼요</p>
          </div>
          <button type="button" onClick={onClose} aria-label="닫기" className="-mr-1 p-1">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        {/* 불러오는 중·실패일 때는 오늘의 조각 줄 없이 그 자리를 채움 (피그마 로딩·불러오기 실패) */}
        {loading ? (
          <div className="mt-3 flex flex-col gap-1" aria-busy="true" aria-label="기록을 불러오는 중">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`h-[52px] rounded-[12px] ${glass}`} />
            ))}
          </div>
        ) : failed ? (
          <div className="mt-3 flex flex-col gap-3 px-3 pt-3" role="alert">
            <p className="text-[18px] font-bold text-[#f1fbf9]">기록을 불러오지 못했어요</p>
            <p className="text-[14px] text-[#cbd4d2]">잠시 후 다시 불러와 주세요.</p>
            {/* 피그마 Button v3 Primary L: 바탕색 없이 유리만 */}
            <button type="button" onClick={() => setRetry((n) => n + 1)} className={`h-14 w-full rounded-[20px] text-[19px] font-bold ${glass}`}>
              다시 불러오기
            </button>
          </div>
        ) : (
          <>
            <div className={`mt-3 flex h-[52px] items-center gap-3 rounded-[12px] px-3 ${glass}`}>
              <ScrollIcon className="h-6 w-6" />
              <span className="flex items-center gap-1.5">
                <span className="text-[16px] font-bold">오늘의 조각</span>
                <span className="text-[13px] font-medium text-[#9ea7a5] tabular-nums">{keys.length}</span>
              </span>
            </div>

            <div className="flex-1 pl-3">
              {keys.length === 0 ? (
                <div className="mt-4">
                  <p className="text-[13px] text-white/85">아직 빛나는 별이 없어요</p>
                  <Link href="/talisman" onClick={go("/talisman")} className="mt-2 inline-block text-[13px] font-bold text-logo">
                    오늘의 별 띄우러 가기 →
                  </Link>
                </div>
              ) : (
                byMonth(keys).map((g, i) => (
                  <div key={g.month}>
                    {/* 두 번째 달부터 오른쪽에 구분선 */}
                    <div className="flex items-center gap-3 pt-3 pb-2 pl-3">
                      <p className="text-[13px] font-medium text-[#9ea7a5]">{g.month}</p>
                      {i > 0 && <span className="h-px flex-1 bg-[#9ea7a5]/30" />}
                    </div>
                    {g.keys.map((k) => {
                      const r = days[k];
                      const href = `/galaxy/memo?date=${k}`;
                      return (
                        // 조각(메모)을 남기기 전인 날은 한 단계 흐리게
                        <Link key={k} href={href} onClick={go(href)} className="block px-3 py-2 font-medium">
                          <p className={`text-[14px] ${r.memo ? "text-[#f1fbf9]" : "text-[#cbd4d2]"}`}>
                            {parseKey(k).getDate()}일{k === today ? " · 오늘" : ""}
                          </p>
                          <p className={`truncate text-[13px] ${r.memo ? "text-[#cbd4d2]" : "text-[#9ea7a5]"}`}>{r.memo?.text ?? `${TALISMANS[r.talisman].name} 부적`}</p>
                        </Link>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
