import type React from "react";

// 피그마 04 「별자리 완성 이후」: 402×874 화면 기준 좌표를 %로 옮김
const W = 402;
const H = 874;
const at = (x: number, y: number): React.CSSProperties => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/** 완성 후 N번째 기록의 별똥별: [색, 별 중심 x, y, 꼬리 가로 폭] */
const SHOTS: [string, number, number, number][] = [
  ["#fff29a", 248, 209, 77],
  ["#ffafcb", 90, 230, 52],
  ["#9ef0c1", 176, 259, 39],
  ["#a3d8ff", 61, 302, 43],
  ["#ceb1ff", 295, 310, 60],
  ["#ffd09e", 373, 333, 35],
  ["#ffb5a3", 347, 700, 48],
  ["#b3bcff", 55, 700, 31],
  ["#f2aff0", 290, 755, 35],
  ["#d5f29d", 112, 755, 52],
  ["#98efef", 201, 785, 69],
];

/** 단계별 은하수 안개: [색, x, y, w, h, 가운데 알파] — 바깥으로 45%에서 알파 0.45배, 끝에서 0 */
const FOG: [string, number, number, number, number, number][] = [
  ["157,128,255", -85, 280, 340, 450, 0.62],
  ["84,218,215", 120, 208, 360, 400, 0.47],
  ["148,171,255", -110, 530, 360, 360, 0.42],
  ["190,154,255", 100, 580, 380, 300, 0.36],
  ["121,207,255", 90, 370, 280, 410, 0.24],
];

// 피그마 값보다 안개를 진하게 (1이면 피그마 그대로)
const FOG_BOOST = 1.5;

export const SHOT_MAX = SHOTS.length;

/** 별똥별 하나: 네 갈래 별 + 오른쪽 위로 32° 꼬리 + 꼬리 시작 점. style 자리가 별 중심 */
export function Shot({ color, tail, style, className = "" }: { color: string; tail: number; style?: React.CSSProperties; className?: string }) {
  return (
    <span className={`absolute ${className}`} style={style}>
      <span
        className="absolute top-0 left-0 h-[2px] origin-left -translate-y-1/2 -rotate-[32deg]"
        style={{ width: tail / Math.cos((32 * Math.PI) / 180), background: `linear-gradient(to right, ${color} 19%, transparent)` }}
      />
      <span className="absolute -top-0.5 left-0 h-1 w-1 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}e6` }} />
      <svg viewBox="0 0 16 16" className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-[8deg]" style={{ filter: `drop-shadow(0 0 3.5px ${color}8c)` }}>
        <path
          fill={color}
          d="M15.13 6.76 10.83 5.17 9.25.87a1.33 1.33 0 0 0-2.49 0L5.17 5.17.87 6.75a1.33 1.33 0 0 0 0 2.49l4.3 1.59 1.58 4.3a1.33 1.33 0 0 0 2.49 0l1.59-4.3 4.3-1.58a1.33 1.33 0 0 0 0-2.49Z"
        />
      </svg>
    </span>
  );
}

/** 완성 후 쌓인 기록 수(0~11)만큼 별똥별, 안개는 단계마다 조금씩 짙어짐. fresh면 마지막 별똥별이 떠오름 */
export default function ShootingStars({ count, fresh }: { count: number; fresh?: boolean }) {
  const n = Math.min(count, SHOT_MAX);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {FOG.map(([rgb, x, y, w, h, a], k) => (
        <span
          key={k}
          className="absolute transition-opacity duration-1000"
          style={{
            ...at(x, y),
            width: `${(w / W) * 100}%`,
            height: `${(h / H) * 100}%`,
            // 안개 k번째는 2k번째 기록부터 짙어져 11번째에 다 참
            opacity: Math.min(1, Math.max(0, (n - 2 * k) / (SHOT_MAX - 2 * k))),
            background: `radial-gradient(closest-side, rgba(${rgb},${a * FOG_BOOST}), rgba(${rgb},${a * FOG_BOOST * 0.45}) 45%, rgba(${rgb},0))`,
          }}
        />
      ))}
      {/* 하단 하늘 · 대비 보정 */}
      <span className="absolute inset-x-0 bottom-0 h-[31.35%]" style={{ background: "linear-gradient(to bottom, rgba(4,40,69,0), rgba(4,40,69,0.09) 40%, rgba(4,40,69,0.31))" }} />
      {SHOTS.slice(0, n).map(([color, x, y, tail], i) => (
        <Shot key={i} color={color} style={at(x, y)} tail={tail} className={fresh && i === n - 1 ? "animate-[fade-in_1.2s_ease-out_both]" : ""} />
      ))}
    </div>
  );
}
