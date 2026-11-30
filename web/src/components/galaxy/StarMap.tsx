"use client";

import { shortDate } from "@/lib/records";

/** 은하계·별자리 선택 화면 배경 (피그마 「09 은하계」) */
export const GALAXY_BG = "linear-gradient(180deg, #00151d 0%, #01151d 15%, #01334d 30%, #005e94 48%, #007bc2 60%, #009acf 72%, #01b7c2 100%)";

export type GalaxyDay = { date: string; saved: boolean; memo: string | null };

type StarMapProps = {
  /** 이번 달 YYYY-MM */
  month: string;
  today: string;
  /** 이번 달 기록 (GET /api/galaxy 의 days) */
  days: GalaxyDay[];
  /** 위에 날짜 이름표를 붙일 날 (누른 별) */
  selected: string | null;
  /** 오늘의 별이 밝아지는 중 */
  lighting?: boolean;
  onSelect: (key: string) => void;
};

// 피그마 「09 은하계 · 부적 저장 완료」(1120:17949)의 별자리 점 147개, 화면 좌표(402×874) 기준. 이웃한 점끼리 이어지게 정렬함
// ponytail: 피그마에 윤곽이 이 하나뿐이라 12지신 모두 같은 모양. 동물별 윤곽이 나오면 zodiac → 점 배열로 나눔
const DOTS: [number, number][] = [[239,464],[234,469],[228,472],[220,472],[213,469],[155,493],[162,500],[176,506],[190,507],[205,507],[216,507],[229,507],[239,505],[251,502],[262,498],[272,493],[278,498],[280,486],[288,490],[290,477],[297,471],[295,469],[299,459],[302,447],[302,435],[300,423],[319,410],[295,416],[288,407],[280,400],[270,396],[255,396],[247,400],[239,405],[232,412],[224,419],[216,414],[205,412],[196,409],[179,409],[165,413],[155,421],[151,426],[144,440],[141,454],[141,465],[142,478],[148,484],[134,512],[136,535],[140,552],[195,545],[184,557],[169,561],[154,560],[142,567],[140,576],[128,569],[124,553],[121,542],[119,529],[114,519],[118,502],[105,511],[95,506],[85,504],[70,506],[55,514],[47,525],[44,540],[48,554],[54,563],[63,569],[78,569],[78,543],[84,532],[94,533],[101,543],[101,560],[102,573],[108,585],[114,592],[122,597],[135,605],[140,619],[139,628],[145,638],[160,645],[175,642],[187,635],[192,622],[200,617],[221,618],[230,630],[269,641],[277,631],[281,616],[281,597],[290,582],[295,553],[296,539],[299,528],[323,510],[331,483],[326,472],[325,460],[337,459],[350,451],[361,443],[365,426],[365,409],[361,393],[354,382],[346,374],[333,370],[321,371],[298,366],[290,353],[279,340],[268,333],[238,322],[233,313],[230,303],[221,297],[208,294],[193,292],[184,297],[182,307],[172,313],[160,317],[147,328],[135,338],[129,348],[117,357],[99,385],[104,401],[92,399],[78,399],[63,402],[53,410],[44,421],[40,436],[40,454],[56,476],[63,482],[74,486],[87,489]];
/** 별자리의 두 눈 (큰 별) */
const EYES: [number, number][] = [[182,454],[267,440]];
const VB = { x: 30, y: 280, w: 345, h: 375 };
const pct = ([x, y]: [number, number]) => ({ left: `${((x - VB.x) / VB.w) * 100}%`, top: `${((y - VB.y) / VB.h) * 100}%` });

// 나의 은하계 별자리 (F-07): 그 달의 날마다 윤곽의 한 구간을 맡음
// 부적을 저장한 날 = 그 구간의 희미한 점이 나타남 · 조각을 남긴 날 = 구간 끝에 빛나는 별
export default function StarMap({ month, today, days, selected, lighting = false, onSelect }: StarMapProps) {
  const [y, m] = month.split("-").map(Number);
  const n = new Date(y, m, 0).getDate();
  const byDate = new Map(days.map((d) => [d.date, d]));
  const segs = Array.from({ length: n }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, "0")}`;
    const dots = DOTS.slice(Math.floor((i * DOTS.length) / n), Math.floor(((i + 1) * DOTS.length) / n));
    return { date, dots, end: dots[dots.length - 1], rec: byDate.get(date) };
  }).filter((s) => s.rec?.saved);
  const stars = segs.filter((s) => s.rec?.memo);
  const label = selected ?? (byDate.get(today)?.saved ? today : null);
  const labelAt = segs.find((s) => s.date === label)?.end;

  return (
    <div className="relative mx-auto w-full max-w-[345px]" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="star-glow">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {segs.map((s) => s.dots.map(([x, yy]) => <circle key={`${x},${yy}`} cx={x} cy={yy} r={4.4} fill="#8d9ebe" opacity={0.85} />))}
        {stars.length > 0 && EYES.map(([x, yy]) => <Star key={`${x},${yy}`} x={x} y={yy} r={9} />)}
        {stars.map((s) => (
          <g key={s.date} className={lighting && s.date === today ? "animate-[breathe_1.2s_ease-in-out_infinite]" : ""} style={{ transformOrigin: `${s.end[0]}px ${s.end[1]}px` }}>
            <Star x={s.end[0]} y={s.end[1]} r={5.7} />
          </g>
        ))}
      </svg>

      {/* 누를 수 있는 빛나는 별 */}
      {stars.map((s) => (
        <button
          key={s.date}
          type="button"
          onClick={() => onSelect(s.date)}
          aria-label={`${shortDate(s.date)} 빛나는 별`}
          className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={pct(s.end)}
        />
      ))}

      {label && labelAt && (
        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+14px)] rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-white"
          style={pct(labelAt)}
        >
          {shortDate(label)}
        </span>
      )}
    </div>
  );
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r * 2.4} fill="url(#star-glow)" opacity={0.55} />
      <circle cx={x} cy={y} r={r} fill="#f8f8f8" />
    </>
  );
}
