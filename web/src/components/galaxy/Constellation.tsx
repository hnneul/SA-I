import { useId } from "react";
import type { Zodiac } from "@/lib/characters";
import { CONSTELLATIONS } from "@/lib/constellations";

type Props = {
  zodiac: Zodiac;
  /** 보이는 점 수 (없으면 전부) */
  shown?: number;
  /** 켜진 큰 별 수 (없으면 전부) — 오늘의 조각을 남긴 만큼 */
  lit?: number;
  /** 오늘 새로 생긴 점 [시작, 끝) — 하나씩 떠오르며 반짝 */
  freshDots?: [number, number];
  /** 오늘 새로 켜진 별 번호 — 떠오르며 크게 반짝 */
  freshStar?: number;
  className?: string;
};

// 십이지신 별자리 (Figma "09 은하계 · ○ 완료"): 점이 이어져 캐릭터 모양이 되고, 조각을 남길수록 큰 별이 켜짐
// 오늘 생긴 점·별은 어디에 생겼는지 바로 보이게 떠오르는 모션 + 퍼지는 빛 고리
export default function Constellation({ zodiac, shown, lit, freshDots, freshStar, className = "" }: Props) {
  const gid = useId();
  const { dots, stars } = CONSTELLATIONS[zodiac];
  const n = shown ?? dots.length;
  const on = lit ?? stars.length;
  const [fa, fb] = freshDots ?? [-1, -1];
  // 새 점들의 가운데 (빛 고리 위치)
  const fresh = fa >= 0 ? dots.slice(fa, fb) : [];
  const cx = fresh.length ? fresh.reduce((s, d) => s + d[0], 0) / fresh.length : 0;
  const cy = fresh.length ? fresh.reduce((s, d) => s + d[1], 0) / fresh.length : 0;

  return (
    <svg viewBox="-6 -6 112 112" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${gid}g`}>
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="30%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#d9f3ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d9f3ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {dots.slice(0, n).map(([x, y, r], i) => {
        const isNew = i >= fa && i < fb;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="#dde3ff"
            opacity={0.6}
            className={isNew ? "animate-[dot-rise_.9s_cubic-bezier(.2,.8,.2,1)_both]" : ""}
            style={isNew ? { transformBox: "fill-box", transformOrigin: "center", animationDelay: `${(i - fa) * 0.12}s` } : undefined}
          />
        );
      })}

      {/* 새 점이 생긴 자리: 빛 고리가 두 번 퍼짐 */}
      {fresh.length > 0 &&
        [0, 1].map((k) => (
          <circle
            key={`ring${k}`}
            cx={cx}
            cy={cy}
            r={6}
            fill="none"
            stroke="#bff6ff"
            strokeWidth={0.6}
            className="animate-[ring-out_1.6s_ease-out_both]"
            style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${0.3 + k * 0.7}s` }}
          />
        ))}

      {stars.slice(0, on).map(([x, y, r], i) => {
        const isNew = i === freshStar;
        return (
          <g key={`s${i}`}>
            {isNew && (
              <circle
                cx={x}
                cy={y}
                r={r * 2}
                fill="none"
                stroke="#e6fbff"
                strokeWidth={0.5}
                className="animate-[ring-out_1.6s_ease-out_infinite]"
                style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "1s", animationIterationCount: 3 }}
              />
            )}
            <g
              className={isNew ? "animate-[star-rise_1.4s_cubic-bezier(.2,.8,.2,1)_both]" : ""}
              style={isNew ? { transformBox: "fill-box", transformOrigin: "center" } : undefined}
            >
              <circle cx={x} cy={y} r={r * 1.9} fill={`url(#${gid}g)`} />
              <circle cx={x} cy={y} r={r * 0.75} fill="#fff" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
