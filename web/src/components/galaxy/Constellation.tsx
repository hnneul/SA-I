import type React from "react";
import { useId } from "react";
import type { Zodiac } from "@/lib/characters";
import { CONSTELLATIONS } from "@/lib/constellations";

type Props = {
  zodiac: Zodiac;
  /** 보이는 점 수 (없으면 전부) */
  shown?: number;
  /** 켜진 큰 별 수 (없으면 전부) — 오늘의 조각을 남긴 만큼. 점이 이어진 순서대로 켜짐 */
  lit?: number;
  /** 오늘 새로 생긴 점 [시작, 끝) — 하나씩 은은하게 켜짐 */
  freshDots?: [number, number];
  /** 오늘 새로 켜진 별 번호 (켜지는 순서 기준) — 빛 번짐이 천천히 커짐 */
  freshStar?: number;
  /** 켜진 별을 누르면 그날 조각 보기 (켜지는 순서 기준). 없으면 누를 수 없는 그림 */
  starLinks?: { label: string; onClick: () => void }[];
  className?: string;
};

// 십이지신 별자리 (Figma "09 은하계 · ○ 완료"): 점이 이어져 캐릭터 모양이 되고, 조각을 남길수록 큰 별이 켜짐
// 오늘 생긴 점·별은 제자리에서 은은하게 빛나며 켜짐
export default function Constellation({ zodiac, shown, lit, freshDots, freshStar, starLinks, className = "" }: Props) {
  const gid = useId();
  const { dots, stars } = CONSTELLATIONS[zodiac];
  const n = shown ?? dots.length;
  const on = lit ?? stars.length;
  const [fa, fb] = freshDots ?? [-1, -1];
  const step = Math.min(0.12, 1 / Math.max(1, fb - fa));
  // 큰 별마다 가장 가까운 점 → 그 점이 이어진 순서대로 켜지고, 안 켜진 별은 그 점까지 이어지면 작은 점으로 보임
  const near = stars.map(([x, y]) => dots.reduce((b, [dx, dy], i) => ((dx - x) ** 2 + (dy - y) ** 2 < (dots[b][0] - x) ** 2 + (dots[b][1] - y) ** 2 ? i : b), 0));
  const order = stars.map((_, i) => i).sort((a, b) => near[a] - near[b]);
  const rise = (i: number) =>
    i >= fa && i < fb
      ? {
          className: "animate-[dot-glow_1.2s_cubic-bezier(.22,1,.36,1)_both]",
          style: { transformBox: "fill-box" as const, transformOrigin: "center", animationDelay: `${(i - fa) * step}s` },
        }
      : {};

  return (
    <svg viewBox="-6 -6 112 112" className={`overflow-visible ${className}`} aria-hidden={starLinks ? undefined : true}>
      <defs>
        <radialGradient id={`${gid}g`}>
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="30%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#d9f3ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d9f3ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {dots.slice(0, n).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#dde3ff" opacity={0.6} {...rise(i)} />
      ))}

      {order.map((si, i) => {
        const [x, y, r] = stars[si];
        if (i >= on) return near[si] < n ? <circle key={`s${i}`} cx={x} cy={y} r={r * 0.55} fill="#dde3ff" opacity={0.6} {...rise(near[si])} /> : null;
        const isNew = i === freshStar;
        const link = starLinks?.[i];
        return (
          <g
            key={`s${i}`}
            {...(link && {
              role: "button",
              tabIndex: 0,
              "aria-label": link.label,
              className: "group cursor-pointer outline-none",
              onClick: link.onClick,
              onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), link.onClick()),
            })}
          >
            {/* 별이 작아서 손가락으로 누를 자리를 넓힘 */}
            {link && <circle cx={x} cy={y} r={6} fill="transparent" />}
            {/* 브라우저 기본 테두리 대신, 키보드로 고를 때만 얇은 원 */}
            {link && <circle cx={x} cy={y} r={r * 2.2} fill="none" stroke="#fff" strokeWidth={0.6} className="opacity-0 group-focus-visible:opacity-100" />}
            <g
              className={isNew ? "animate-[star-bloom_1.8s_cubic-bezier(.22,1,.36,1)_.9s_both]" : ""}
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
