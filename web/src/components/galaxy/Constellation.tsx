import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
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
  starLinks?: { label: string; date: string; onClick: () => void }[];
  /** 별자리 완성 연출 (피그마 05): 0.8s부터 윤곽 점을 따라 빛이 지나가고, 3.2s에 큰 별이 한 번 밝아짐 */
  celebrate?: boolean;
  className?: string;
};

// 십이지신 별자리 (Figma "09 은하계 · ○ 완료"): 점이 이어져 캐릭터 모양이 되고, 조각을 남길수록 큰 별이 켜짐
// 오늘 생긴 점·별은 제자리에서 은은하게 빛나며 켜짐
export default function Constellation({ zodiac, shown, lit, freshDots, freshStar, starLinks, celebrate, className = "" }: Props) {
  const gid = useId();
  // 날짜 말풍선을 띄운 별 (켜지는 순서 기준). 마우스 올리기·키보드 포커스·폰 첫 탭
  const [tip, setTip] = useState<number | null>(null);
  // 폰: 누르기 직전에 이미 말풍선이 떠 있었으면 두 번째 탭 → 조각으로 이동
  const press = useRef({ touch: false, open: false });
  useEffect(() => {
    if (tip === null) return;
    const close = (e: PointerEvent) => !(e.target as Element).closest?.("[data-star]") && setTip(null);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [tip]);
  const { dots, stars } = CONSTELLATIONS[zodiac];
  const n = shown ?? dots.length;
  const on = lit ?? stars.length;
  const [fa, fb] = freshDots ?? [-1, -1];
  const step = Math.min(0.12, 1 / Math.max(1, fb - fa));
  // 큰 별마다 가장 가까운 점 → 그 점이 이어진 순서대로 켜지고, 안 켜진 별은 그 점까지 이어지면 작은 점으로 보임
  const near = stars.map(([x, y]) => dots.reduce((b, [dx, dy], i) => ((dx - x) ** 2 + (dy - y) ** 2 < (dots[b][0] - x) ** 2 + (dots[b][1] - y) ** 2 ? i : b), 0));
  const order = stars.map((_, i) => i).sort((a, b) => near[a] - near[b]);
  const rise = (i: number) => {
    const a = [];
    if (i >= fa && i < fb) a.push(`dot-glow 1.2s cubic-bezier(.22,1,.36,1) ${(i - fa) * step}s both`);
    // 빛 흐름 0.8~3.12s: 점 순서대로 0.5s씩 (채움 없이 원래 밝기로 돌아옴)
    if (celebrate) a.push(`dot-flow .5s ease-in-out ${0.8 + (i / Math.max(1, n - 1)) * 1.82}s`);
    return a.length ? { style: { transformBox: "fill-box" as const, transformOrigin: "center", animation: a.join(",") } } : {};
  };

  const tipStar = tip !== null && tip < on ? stars[order[tip]] : null;

  const svg = (
    <svg viewBox="-6 -6 112 112" className={`overflow-visible ${starLinks ? "w-full" : className}`} aria-hidden={starLinks ? undefined : true}>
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
              "data-star": "",
              onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setTip(i),
              onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && setTip((t) => (t === i ? null : t)),
              onPointerDown: (e: React.PointerEvent) => (press.current = { touch: e.pointerType !== "mouse", open: tip === i }),
              onFocus: () => setTip(i),
              onBlur: () => setTip((t) => (t === i ? null : t)),
              onClick: () => {
                if (press.current.touch && !press.current.open) return setTip(i);
                link.onClick();
              },
              onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), link.onClick()),
            })}
          >
            {/* 별이 작아서 손가락으로 누를 자리를 넓힘 */}
            {link && <circle cx={x} cy={y} r={6} fill="transparent" />}
            {/* 브라우저 기본 테두리 대신, 키보드로 고를 때만 얇은 원 */}
            {link && <circle cx={x} cy={y} r={r * 2.2} fill="none" stroke="#fff" strokeWidth={0.6} className="opacity-0 group-focus-visible:opacity-100" />}
            <g
              className={isNew ? "animate-[star-bloom_1.8s_cubic-bezier(.22,1,.36,1)_.9s_both]" : celebrate ? "animate-[star-glow_2.24s_ease-in-out_3.2s]" : ""}
              style={isNew || celebrate ? { transformBox: "fill-box", transformOrigin: "center" } : undefined}
            >
              <circle cx={x} cy={y} r={r * 1.9} fill={`url(#${gid}g)`} />
              <circle cx={x} cy={y} r={r * 0.75} fill="#fff" />
            </g>
          </g>
        );
      })}
    </svg>
  );
  if (!starLinks) return svg;

  // 말풍선은 HTML로 띄움 (유리 흐림·글자 크기 고정). 가로는 그림 안쪽으로 가두고, 위쪽 별은 아래로 뒤집음
  const below = tipStar && tipStar[1] < 14;
  return (
    <div className={`relative ${className}`}>
      {svg}
      {tipStar && (
        <span
          aria-hidden
          className="pointer-events-none absolute whitespace-nowrap rounded-[12px] border border-white/30 bg-white/15 px-2.5 py-1 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)] backdrop-blur-md animate-[fade-in_.15s_ease-out]"
          style={{
            left: `clamp(40px, ${((tipStar[0] + 6) / 112) * 100}%, calc(100% - 40px))`,
            top: `${((tipStar[1] + 6) / 112) * 100}%`,
            transform: `translate(-50%, ${below ? "14px" : "calc(-100% - 14px)"})`,
          }}
        >
          {starLinks[tip!].date}
        </span>
      )}
    </div>
  );
}
