import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { ELEMENT_STYLE, type Glyph, type LuckColumn, type RichText } from "@/lib/sajuMap";
import { saveMapView } from "@/mocks/sajuMap";

// 사주 맵(쉬운 버전·전통표) 공통 조각

/** 위쪽 점 (지금 몇 번째 장인지). onSelect가 있으면 눌러서 그 장으로 감 */
export function PageDots({ total, page, onSelect }: { total: number; page: number; onSelect?: (i: number) => void }) {
  return (
    <div className="flex justify-center gap-1.5 pt-1" aria-label={`${total}장 중 ${page + 1}번째`}>
      {Array.from({ length: total }, (_, i) => {
        const dot = <span className={`block h-1.5 w-1.5 rounded-full ${i === page ? "bg-primary" : "bg-line"}`} />;
        return onSelect ? (
          <button key={i} type="button" onClick={() => onSelect(i)} aria-label={`${i + 1}번째 장`} aria-current={i === page} className="-m-1.5 p-1.5">
            {dot}
          </button>
        ) : (
          <span key={i}>{dot}</span>
        );
      })}
    </div>
  );
}

/** 장 제목 */
export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="mt-3 text-center text-[24px] leading-[1.35] font-bold">{children}</h1>;
}

/** 강조가 섞인 문장: 짝수 번째는 그냥, 홀수 번째는 청록 굵게 */
export function Rich({ parts }: { parts: RichText }) {
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-bold text-primary-dark">
            {p}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** "나" 표시 */
export function MeTag({ className = "" }: { className?: string }) {
  return <span className={`absolute rounded-[6px] bg-primary-dark px-1.5 text-[10px] leading-[16px] font-bold text-white ${className}`}>나</span>;
}

/** 오행 그림 */
export function ElementIcon({ element, className = "h-7 w-7" }: { element: Glyph["element"]; className?: string }) {
  return <Image src={ELEMENT_STYLE[element].icon} alt="" width={56} height={56} className={className} />;
}

/** 전통표 글자 칸: 병丙 / 불(양). null이면 시간 모름 칸 (회색 "?") */
export function GlyphBox({ glyph, className = "" }: { glyph: Glyph | null; className?: string }) {
  if (!glyph)
    return <div className={`flex items-center justify-center rounded-[14px] bg-[#eef0f2] text-[17px] font-bold text-ink-sub ${className}`}>?</div>;
  const st = ELEMENT_STYLE[glyph.element];
  return (
    <div className={`flex flex-col items-center justify-center rounded-[14px] ${st.bg} ${className}`}>
      <span className={`text-[17px] leading-tight font-bold ${st.text}`}>
        {glyph.ko}
        {glyph.hanja}
      </span>
      <span className="mt-0.5 text-[10px] text-ink-sub">
        {st.name}({glyph.yinYang})
      </span>
    </div>
  );
}

/** 테두리 있는 설명 카드 (청록 또는 회색 테두리) */
export function InfoCard({ title, body, tone = "teal" }: { title: string; body: string; tone?: "teal" | "gray" }) {
  return (
    <div className={`rounded-[16px] border bg-white px-4 py-4 ${tone === "teal" ? "border-[#5fd6b6]" : "border-line"}`}>
      <p className="text-[15px] font-bold">{title}</p>
      <p className="mt-1.5 text-[13px] leading-[1.6] whitespace-pre-line text-ink-sub">{body}</p>
    </div>
  );
}

/** 대운·세운·월운 가로 띠: 위 이름표, 십성, 천간, 지지, 십성 (지금 칸은 진하게, 밀 수 있으면 지금 칸을 가운데로) */
export function LuckStrip({ columns, current, scroll = false }: { columns: LuckColumn[]; current: number; scroll?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const on = el?.children[current] as HTMLElement | undefined;
    if (scroll && el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [scroll, current]);
  return (
    <div className="rounded-[16px] border border-[#8fe0c8] bg-[#f4fcf9] px-2 py-2">
      <div ref={box} className={`relative flex gap-1.5 ${scroll ? "overflow-x-auto" : ""}`}>
        {columns.map((c, i) => {
          const on = i === current;
          return (
            <div
              key={c.label}
              className={`flex shrink-0 flex-col items-center rounded-[14px] pb-1.5 ${scroll ? "w-[62px]" : "flex-1"} ${on ? "bg-[#d5f3ea]" : ""}`}
            >
              <span
                className={`flex h-7 w-full items-center justify-center rounded-full text-[12px] font-bold text-white ${on ? "bg-[#0f6e5e]" : "bg-[#1ec4a0]"}`}
              >
                {c.label}
              </span>
              <span className="mt-1 text-[10px] text-ink-sub">{c.stemGod}</span>
              <GlyphBox glyph={c.stem} className="mt-1 h-[50px] w-[52px]" />
              <GlyphBox glyph={c.branch} className="mt-1.5 h-[50px] w-[52px]" />
              <span className="mt-1 text-[10px] text-ink-sub">{c.branchGod}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 도넛 그래프 (가운데 글자) */
export function Donut({ items, center, sub }: { items: { color: string; percent: number }[]; center: string; sub: string }) {
  const r = 38;
  const len = 2 * Math.PI * r;
  const total = items.reduce((s, it) => s + it.percent, 0) || 1;
  let acc = 0;
  return (
    <div className="relative h-[112px] w-[112px]">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        {items.map((it, i) => {
          const part = (it.percent / total) * len;
          const el = (
            <circle
              key={i}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={it.color}
              strokeWidth="11"
              strokeDasharray={`${Math.max(part - 1.2, 0)} ${len}`}
              strokeDashoffset={-acc}
            />
          );
          acc += part;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[12px] leading-tight font-bold">{center}</span>
        <span className="mt-0.5 text-[10px] text-ink-sub">{sub}</span>
      </div>
    </div>
  );
}

/** 상단 오른쪽 「보기 바꾸기」: 다른 보기로 가면서 고른 방식을 저장 (03-H 기억) */
export function SwitchView({ to }: { to: "easy" | "table" }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        saveMapView(to);
        router.replace(`/saju-map/${to}`);
      }}
      className="text-[13px] font-semibold text-ink-sub"
    >
      {to === "easy" ? "쉬운 버전으로 보기" : "전통표로 보기"}
    </button>
  );
}
