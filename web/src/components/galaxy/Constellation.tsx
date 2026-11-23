import type { Zodiac } from "@/lib/characters";
import { CONSTELLATIONS } from "@/lib/constellations";

type Props = {
  zodiac: Zodiac;
  /** 보이는 점 수 (없으면 전부). 나머지 점은 아주 희미하게 */
  shown?: number;
  /** 밝게 빛나는 별 위치(점 순서) — 오늘의 조각을 남긴 날 */
  stars?: number[];
  /** 이제 막 생긴 별 (반짝 연출) */
  fresh?: number;
  /** 아직 안 보이는 점도 흐릿하게 그릴지 */
  ghost?: boolean;
  className?: string;
};

// 십이지신 별자리: 점을 이어 캐릭터 모양이 됨
export default function Constellation({ zodiac, shown, stars = [], fresh, ghost = false, className = "" }: Props) {
  // Figma에 아직 없는 별자리는 빈 칸
  const dots = CONSTELLATIONS[zodiac] ?? [];
  const n = shown ?? dots.length;
  return (
    <svg viewBox="-6 -6 112 112" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="star-glow">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#bff6ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#bff6ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map(([x, y, r, a], i) =>
        i < n ? (
          <g key={i}>
            {a >= 0.97 && <circle cx={x} cy={y} r={r * 2.6} fill="url(#star-glow)" />}
            <circle cx={x} cy={y} r={Math.max(r * 0.75, 0.75)} fill="#e9fbff" opacity={a} />
          </g>
        ) : ghost ? (
          <circle key={i} cx={x} cy={y} r={0.55} fill="#e9fbff" opacity={0.14} />
        ) : null,
      )}
      {stars.map((i) => {
        const d = dots[Math.min(i, dots.length - 1)];
        if (!d) return null;
        return (
          <g key={`s${i}`} className={i === fresh ? "origin-center animate-[pop-in_.8s_ease-out]" : ""} style={{ transformBox: "fill-box" }}>
            <circle cx={d[0]} cy={d[1]} r={4.5} fill="url(#star-glow)" />
            <circle cx={d[0]} cy={d[1]} r={1.5} fill="#fff" />
          </g>
        );
      })}
    </svg>
  );
}
