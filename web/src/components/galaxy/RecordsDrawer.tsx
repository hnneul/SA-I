"use client";

import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import { CloseIcon, ScrollIcon } from "@/components/icons";
import { parseKey } from "@/lib/records";
import type { DayRecord } from "@/lib/store";
import { TALISMANS, talismanSquare } from "@/mocks/talisman";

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
    // 실제로는 기록 API를 불러오는 동안 회색 칸을 보여줌. 인터넷이 끊겨 있으면 실패 화면
    setLoading(true);
    setFailed(false);
    const t = setTimeout(() => {
      setLoading(false);
      setFailed(typeof navigator !== "undefined" && !navigator.onLine);
    }, 350);
    return () => clearTimeout(t);
  }, [open, retry]);

  if (!open) return null;
  const keys = Object.keys(days)
    .filter((k) => days[k].saved)
    .sort()
    .reverse();

  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-[393px]">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/45 animate-[fade-in_.2s_ease-out]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="기록 모아보기"
        className="absolute inset-y-0 right-0 flex w-[80%] flex-col overflow-y-auto rounded-l-[16px] border-l border-white/10 bg-[#13212b]/95 px-4 pt-[18px] pb-10 text-white backdrop-blur animate-[fade-in_.2s_ease-out]"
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

        <div className="mt-3 flex items-center gap-2.5 rounded-[12px] border border-white/20 px-3.5 py-3">
          <ScrollIcon className="h-5 w-5" />
          <span className="text-[15px] font-bold">오늘의 조각</span>
          <span className="text-[12px] text-white/60 tabular-nums">{loading ? "" : keys.length}</span>
        </div>

        <div className="ml-3 flex-1 border-l border-white/15 pl-5">
          {loading ? (
            <div className="mt-4 space-y-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-11 animate-pulse rounded-[10px] bg-white/10" />
              ))}
            </div>
          ) : failed ? (
            <div className="mt-6" role="alert">
              <p className="text-[15px] font-bold">기록을 불러오지 못했어요</p>
              <p className="mt-1.5 text-[13px] text-white/75">잠시 후 다시 불러와 주세요.</p>
              <Button className="mt-4" onClick={() => setRetry((n) => n + 1)}>
                다시 불러오기
              </Button>
            </div>
          ) : keys.length === 0 ? (
            <div className="mt-4">
              <p className="text-[13px] text-white/85">아직 빛나는 별이 없어요</p>
              <Link href="/talisman" onClick={go("/talisman")} className="mt-2 inline-block text-[13px] font-bold text-logo">
                오늘의 별 띄우러 가기 →
              </Link>
            </div>
          ) : (
            byMonth(keys).map((g) => (
              <div key={g.month}>
                <p className="mt-4 text-[12px] text-white/70">{g.month}</p>
                {g.keys.map((k) => {
                  const r = days[k];
                  return (
                    <div key={k} className="flex items-center gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-bold">{parseKey(k).getDate()}일</p>
                        <p className="truncate text-[12px] text-white/75">{r.memo?.text ?? `${TALISMANS[r.talisman].name} 부적`}</p>
                      </div>
                      {r.memo && (
                        <Image src={talismanSquare(r.talisman)} alt="" width={72} height={72} className="h-9 w-9 shrink-0 rounded-[4px] object-cover" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
