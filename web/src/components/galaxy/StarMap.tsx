"use client";

import type { DayRecord } from "@/lib/store";
import { shortDate } from "@/lib/records";

type StarMapProps = {
  /** 오늘 날짜 키 */
  today: string;
  todayState: "none" | "unsaved" | "faint" | "bright";
  /** 지난 날 기록 (오늘 제외) */
  days: Record<string, DayRecord>;
  /** 지난 날 중 부적을 뽑지 않은 날 (빈자리) */
  emptyDays: string[];
  /** 위에 날짜 이름표를 붙일 날 (누른 별) */
  selected: string | null;
  /** 오늘의 별이 밝아지는 중 */
  lighting?: boolean;
  onSelect: (key: string) => void;
};

const SIZE = 340;
const C = SIZE / 2;

/** 날짜 순서대로 나선 모양으로 퍼뜨림 (같은 날은 늘 같은 자리) */
function place(i: number, n: number) {
  const r = 46 + 112 * Math.sqrt((i + 1) / Math.max(n, 1));
  const a = i * 2.39996 + 0.6;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) * 0.92 };
}

// 나의 은하계 별자리 지도: 메모가 있는 날은 밝은 별, 메모 전은 희미한 별, 뽑지 않은 날은 빈자리
export default function StarMap({ today, todayState, days, emptyDays, selected, lighting = false, onSelect }: StarMapProps) {
  const keys = [...Object.keys(days), ...emptyDays].sort().reverse();
  const pos = new Map(keys.map((k, i) => [k, place(i, keys.length)]));
  // 별자리 선은 최근 밝은 별 8개를 왼쪽부터 이음
  const bright = keys.filter((k) => days[k]?.memo).slice(0, 8).sort((a, b) => pos.get(a)!.x - pos.get(b)!.x);
  const label = selected ?? today;
  const labelPos = label === today ? { x: C, y: C } : pos.get(label);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="star-glow">
            <stop offset="0%" stopColor="#fff6c8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f5e08a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f5e08a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="today-glow">
            <stop offset="0%" stopColor="#bff5e2" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#5fd3ad" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#5fd3ad" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* 테두리 원과 세로 점선 */}
        <ellipse cx={C} cy={C} rx={164} ry={152} fill="none" stroke="#3b5f55" strokeDasharray="2 6" />
        <line x1={C} y1={-60} x2={C} y2={SIZE + 60} stroke="#2f4d45" strokeDasharray="3 5" />
        {/* 밝은 별끼리 잇는 별자리 선 */}
        {bright.slice(1).map((k, i) => {
          const a = pos.get(bright[i])!;
          const b = pos.get(k)!;
          return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#4c7a6c" strokeWidth={0.8} strokeDasharray="3 4" />;
        })}
        {/* 배경의 작은 점 */}
        {Array.from({ length: 36 }).map((_, i) => {
          const p = place(i * 1.7 + 3, 60);
          return <circle key={i} cx={(p.x * 1.03) % SIZE} cy={(p.y * 0.97 + 9) % SIZE} r={1.6} fill="#2f6b5c" />;
        })}
        {keys.map((k) => {
          const p = pos.get(k)!;
          const r = days[k];
          if (!r) return <circle key={k} cx={p.x} cy={p.y} r={2.6} fill="none" stroke="#4d6d64" strokeWidth={1} />;
          if (r.memo)
            return (
              <g key={k}>
                <circle cx={p.x} cy={p.y} r={11} fill="url(#star-glow)" />
                <circle cx={p.x} cy={p.y} r={3.4} fill="#fffbe6" />
              </g>
            );
          return <circle key={k} cx={p.x} cy={p.y} r={2.8} fill="#4fa58d" />;
        })}
        {/* 오늘의 별 */}
        {todayState === "bright" || lighting ? (
          <g className={lighting ? "origin-center animate-[breathe_1.2s_ease-in-out_infinite]" : ""} style={{ transformOrigin: `${C}px ${C}px` }}>
            <circle cx={C} cy={C} r={lighting ? 70 : 34} fill="url(#today-glow)" />
            <path d={`M${C} ${C - 18} Q${C + 3} ${C - 3} ${C + 18} ${C} Q${C + 3} ${C + 3} ${C} ${C + 18} Q${C - 3} ${C + 3} ${C - 18} ${C} Q${C - 3} ${C - 3} ${C} ${C - 18}Z`} fill="#e8fff6" />
          </g>
        ) : todayState === "faint" ? (
          <g>
            <circle cx={C} cy={C} r={18} fill="url(#today-glow)" opacity={0.6} />
            <path d={`M${C} ${C - 9} L${C + 2} ${C - 2} L${C + 9} ${C} L${C + 2} ${C + 2} L${C} ${C + 9} L${C - 2} ${C + 2} L${C - 9} ${C} L${C - 2} ${C - 2}Z`} fill="#9fe3cd" />
          </g>
        ) : (
          <path d={`M${C} ${C - 7} L${C + 1.5} ${C - 1.5} L${C + 7} ${C} L${C + 1.5} ${C + 1.5} L${C} ${C + 7} L${C - 1.5} ${C + 1.5} L${C - 7} ${C} L${C - 1.5} ${C - 1.5}Z`} fill="#8b9a95" />
        )}
      </svg>

      {/* 누를 수 있는 별 (화면 읽기용 이름 포함) */}
      {keys.map((k) => {
        const p = pos.get(k)!;
        return (
          <button
            key={k}
            type="button"
            onClick={() => onSelect(k)}
            aria-label={`${shortDate(k)} ${days[k] ? (days[k].memo ? "밝은 별" : "희미한 별") : "부적을 뽑지 않은 날"}`}
            className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${(p.x / SIZE) * 100}%`, top: `${(p.y / SIZE) * 100}%` }}
          />
        );
      })}
      <button
        type="button"
        onClick={() => onSelect(today)}
        aria-label={`오늘 ${shortDate(today)}의 별`}
        className="absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />

      {labelPos && (
        <span
          className="pointer-events-none absolute -translate-x-1/2 rounded-full border border-white/15 bg-[#1f2523] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-white"
          style={{ left: `${(labelPos.x / SIZE) * 100}%`, top: `calc(${(labelPos.y / SIZE) * 100}% - 44px)` }}
        >
          {shortDate(label)}
        </span>
      )}
    </div>
  );
}
