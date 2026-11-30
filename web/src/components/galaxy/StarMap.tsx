"use client";

import type { DayRecord } from "@/lib/store";
import { shortDate, type TodayStar } from "@/lib/records";

type StarMapProps = {
  /** 오늘 날짜 키 */
  today: string;
  todayState: TodayStar;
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

/** 배경의 작은 점 흩뿌리기 */
function scatter(i: number, n: number) {
  const r = 46 + 112 * Math.sqrt((i + 1) / Math.max(n, 1));
  const a = i * 2.39996 + 0.6;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) * 0.92 };
}

/** 날짜 순서대로 한 줄 나선 위에 놓음 (최근 날이 가운데 쪽, 이웃한 날끼리 가까워 구간이 엇갈리지 않음) */
function place(i: number, n: number) {
  const t = Math.sqrt((i + 1) / Math.max(n, 1));
  const a = t * 3.5 * Math.PI + 0.6;
  const r = 40 + 118 * t;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) * 0.92 };
}

// 나의 은하계 별자리 지도: 부적을 저장한 날끼리 희미한 점 구간으로 잇고, 조각을 남긴 날만 빛나는 별. 뽑지 않은 날은 빈자리
// ponytail: 날짜 나선 배치. 이달의 십이지 별자리 좌표(F-07)가 나오면 place()를 동물별 좌표로 교체
export default function StarMap({ today, todayState, days, emptyDays, selected, lighting = false, onSelect }: StarMapProps) {
  const keys = [...Object.keys(days), ...emptyDays].sort().reverse();
  const pos = new Map(keys.map((k, i) => [k, place(i, keys.length)]));
  // 구간: 부적을 저장한 날을 날짜순으로 이음, 오늘 저장했으면 가운데(오늘 자리)까지
  const path = keys.filter((k) => days[k]).reverse().map((k) => pos.get(k)!);
  if (todayState === "line" || todayState === "bright") path.push({ x: C, y: C });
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
        {/* 희미한 점 구간 (누를 수 없음) */}
        {path.slice(1).map((b, i) => (
          <line key={i} x1={path[i].x} y1={path[i].y} x2={b.x} y2={b.y} stroke="#4c7a6c" strokeWidth={1.2} strokeDasharray="0.1 4" strokeLinecap="round" />
        ))}
        {/* 배경의 작은 점 */}
        {Array.from({ length: 36 }).map((_, i) => {
          const p = scatter(i * 1.7 + 3, 60);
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
          return null; // 조각 전: 구간만 있고 별 없음
        })}
        {/* 오늘의 별 */}
        {todayState === "bright" || lighting ? (
          <g className={lighting ? "origin-center animate-[breathe_1.2s_ease-in-out_infinite]" : ""} style={{ transformOrigin: `${C}px ${C}px` }}>
            <circle cx={C} cy={C} r={lighting ? 70 : 34} fill="url(#today-glow)" />
            <path d={`M${C} ${C - 18} Q${C + 3} ${C - 3} ${C + 18} ${C} Q${C + 3} ${C + 3} ${C} ${C + 18} Q${C - 3} ${C + 3} ${C - 18} ${C} Q${C - 3} ${C - 3} ${C} ${C - 18}Z`} fill="#e8fff6" />
          </g>
        ) : todayState === "line" ? null : (
          <path d={`M${C} ${C - 7} L${C + 1.5} ${C - 1.5} L${C + 7} ${C} L${C + 1.5} ${C + 1.5} L${C} ${C + 7} L${C - 1.5} ${C + 1.5} L${C - 7} ${C} L${C - 1.5} ${C - 1.5}Z`} fill="#8b9a95" />
        )}
      </svg>

      {/* 누를 수 있는 별·빈자리 (화면 읽기용 이름 포함). 조각 전 구간은 누를 수 없음 */}
      {keys.filter((k) => !days[k] || days[k].memo).map((k) => {
        const p = pos.get(k)!;
        return (
          <button
            key={k}
            type="button"
            onClick={() => onSelect(k)}
            aria-label={`${shortDate(k)} ${days[k] ? "빛나는 별" : "부적을 뽑지 않은 날"}`}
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
