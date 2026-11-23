"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { callName } from "@/lib/format";
import { computePillars, relationOf, type Cell, type Pillar } from "@/lib/pillars";
import { useAppState } from "@/lib/store";
import { ELEMENTS, type ElementKey } from "@/mocks/saju";

// F-11 나의 사주 맵 · 사주 표 버전 (Figma v4 시안3)
// 로딩 → ① 내 사주 표 → ② 8칸을 세어 보면 → ③ 기운끼리의 관계 · 전통 표로 보기

const has = (w: string) => {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
};
const josa = (w: string, a: string, b: string) => `${w}${has(w) ? a : b}`;

const CELL_BG: Record<ElementKey, string> = { fire: "bg-[#fde5e1]", wood: "bg-[#e2f5e6]", metal: "bg-[#e7ecf4]", earth: "bg-[#fbf0d3]", water: "bg-[#e1edfb]" };
const COLUMNS: { key: "hour" | "day" | "month" | "year"; label: string; sub: string; trad: string }[] = [
  { key: "hour", label: "태어난 시간", sub: "속마음·앞날", trad: "시주" },
  { key: "day", label: "태어난 날", sub: "진짜 나", trad: "일주" },
  { key: "month", label: "태어난 달", sub: "사람들 속의 나", trad: "월주" },
  { key: "year", label: "태어난 해", sub: "나의 뿌리", trad: "연주" },
];

// 일간(나)의 기운별 설명
const ME_TEXT: Record<ElementKey, { image: string; short: string }> = {
  fire: { image: "햇빛처럼 넓게 퍼지고 크게 타오르는 불", short: "솔직하고 빠르게 움직이는 편이에요." },
  wood: { image: "곧게 뻗어 자라는 나무", short: "새로운 일을 먼저 시작하는 편이에요." },
  earth: { image: "넓고 든든하게 받쳐 주는 땅", short: "쉽게 흔들리지 않고 꾸준한 편이에요." },
  metal: { image: "단단하고 반짝이는 쇠", short: "기준이 분명하고 깔끔하게 정리하는 편이에요." },
  water: { image: "깊고 넓게 흐르는 물", short: "생각이 깊고 흐름을 읽는 편이에요." },
};

const RELATION = {
  same: { label: "나와 같은 편", text: "내 뜻대로 밀고 나가는 힘이 커요.", none: "혼자 버티기보다 함께할 사람을 찾아 보세요." },
  resource: { label: "나를 키워 줘요", text: "배우고 도움받는 힘이 있어요.", none: "배울 곳을 하나 정해 두면 힘이 돼요." },
  wealth: { label: "내가 다듬어요", text: "목표를 정하고 결과를 만들어요.", none: "작은 목표부터 하나씩 끝내 보세요." },
  output: { label: "내 힘을 풀어내요", text: "생각과 재능을 밖으로 꺼내요.", none: "힘을 쓸 곳을 정해 두면 좋아요." },
  officer: { label: "나를 다잡아 줘요", text: "규칙과 책임으로 나를 단단하게 해요.", none: "스스로 속도를 조절해 보세요." },
} as const;

const TEN_GODS = [
  { name: "비견·겁재", text: "나와 같은 편, 나를 밀어 주는 힘" },
  { name: "식신·상관", text: "내 생각과 재능을 풀어내는 힘" },
  { name: "편재·정재", text: "목표를 정하고 결과를 만드는 힘" },
  { name: "편관·정관", text: "규칙과 책임으로 나를 다듬는 힘" },
  { name: "편인·정인", text: "배우고 도움받으며 채우는 힘" },
];

const ELEMENT_DESC: Record<ElementKey, string> = {
  fire: "솔직하고 말과 행동이 빨라요.",
  wood: "새로운 일에 먼저 손이 가요.",
  metal: "필요할 때 기준을 세워요.",
  earth: "꾸준히 이어 가는 연습이 도움이 돼요.",
  water: "일부러 쉬는 시간을 만들어 보세요.",
};

// 8칸 세어 보기 카드 문구 (Figma 시안3에 있는 것만). 없는 건 기존 오행 설명을 씀
const COUNT_HAS: Partial<Record<ElementKey, string>> = {
  fire: "솔직하고 말과 행동이 빨라요.",
  wood: "새로운 일에 먼저 손이 가요.",
  metal: "필요할 때 기준을 세워요.",
};
const COUNT_NONE: Partial<Record<ElementKey, string>> = { earth: "꾸준히 이어 가는 연습이 도움이 돼요.", water: "일부러 쉬는 시간을 만들어 보세요." };

type Selected = { col: (typeof COLUMNS)[number]; pos: "top" | "bottom"; cell: Cell };

export default function SajuTablePage() {
  const router = useRouter();
  const { saju, character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [traditional, setTraditional] = useState(false);
  const [sel, setSel] = useState<Selected | null>(null);

  useEffect(() => {
    // 실제로는 사주 API 응답을 기다림
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const p = computePillars(saju ?? { year: 2004, month: 3, day: 24, time: "15:00" });
  const pillars: Record<string, Pillar> = { hour: p.hour, day: p.day, month: p.month, year: p.year };
  const cells = Object.values(pillars).flatMap((x) => (x ? [x.top, x.bottom] : []));
  const total = cells.length;
  const counts = (Object.keys(ELEMENTS) as ElementKey[]).map((k) => ({ key: k, n: cells.filter((c) => c.element === k).length }));
  const sorted = [...counts].sort((a, b) => b.n - a.n);
  const most = ELEMENTS[sorted[0].key].name;
  const empties = sorted.filter((c) => c.n === 0).map((c) => ELEMENTS[c.key].name);
  const meEl = p.day.top.element;
  const me = ELEMENTS[meEl].name;

  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col" aria-busy="true">
        <Header />
        <div className="flex flex-1 flex-col items-center px-5">
          <div className="relative mt-[20dvh] flex flex-col items-center">
            <div
              className="absolute -top-28 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(120,235,180,0.5) 0%, rgba(185,239,227,0.3) 40%, rgba(255,255,255,0) 70%)" }}
            />
            <Image src="/images/mascot/orb-star.webp" alt="" width={100} height={100} className="relative w-[92px] animate-[float_2s_ease-in-out_infinite]" />
            <Image src="/images/icons/hands.webp" alt="" width={80} height={36} className="relative -mt-1 w-[80px]" />
          </div>
          <h1 className="mt-16 text-[18px] font-bold">내 사주를 풀어 보고 있어요</h1>
          <p className="mt-2 text-[13px] text-ink-sub">태어난 날과 시간으로 8칸을 채우는 중이에요</p>
        </div>
      </main>
    );
  }

  if (traditional) {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back onBack={() => setTraditional(false)} title="전통 표" />
        <div className="px-5 pb-10">
          <h1 className="mt-4 text-[24px] font-bold">전통 표로 보기</h1>
          <p className="mt-1 text-[13px] text-ink-sub">같은 표를 만세력 방식으로 보여 줘요.</p>
          <div className="mt-5 grid grid-cols-4 gap-2 text-center">
            {COLUMNS.map((c) => (
              <p key={c.key} className="text-[13px] font-bold">
                {c.trad}
              </p>
            ))}
            {(["top", "bottom"] as const).map((pos) =>
              COLUMNS.map((c) => {
                const cell = pillars[c.key]?.[pos];
                if (!cell)
                  return (
                    <div key={c.key + pos} className="flex h-[104px] items-center justify-center rounded-[12px] bg-black/[0.04] text-[12px] text-ink-muted">
                      모름
                    </div>
                  );
                return (
                  <div key={c.key + pos} className={`flex h-[104px] flex-col items-center justify-center rounded-[12px] ${CELL_BG[cell.element]}`}>
                    <span className="text-[30px] leading-none font-bold" style={{ color: ELEMENTS[cell.element].color }}>
                      {cell.hanja}
                    </span>
                    <span className="mt-2 text-[11px] text-ink-sub">
                      {cell.read} · {ELEMENTS[cell.element].name}
                    </span>
                    <span className="mt-1 text-[11px] font-bold text-primary-dark">{cell.tenGod}</span>
                  </div>
                );
              }),
            )}
          </div>
          <section className="mt-10 rounded-[16px] border border-line px-4 py-4">
            <h2 className="text-[14px] font-bold text-primary-dark">초록 글자의 쉬운 뜻</h2>
            <dl className="mt-2">
              {TEN_GODS.map((t) => (
                <div key={t.name} className="mt-3">
                  <dt className="text-[13px] font-bold">{t.name}</dt>
                  <dd className="text-[13px] text-ink-sub">{t.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back onBack={() => (page > 0 ? setPage(page - 1) : router.back())} title="나의 사주 맵" />
      <div className="flex justify-center gap-1.5 pt-1" aria-label={`${page + 1} / 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === page ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-[43px]">
        {page === 0 && (
          <>
            <h1 className="mt-4 text-center text-[24px] font-bold">내 사주 표</h1>
            <p className="mt-3 text-center text-[13px] leading-[1.5] text-ink-sub">
              태어난 때를 8칸으로 나눈 표예요.
              <br />
              같은 색은 같은 기운이에요.
            </p>
            <div className="mt-6 grid grid-cols-4 gap-2">
              {COLUMNS.map((c) => (
                <div key={c.key} className="text-center">
                  <p className="text-[12px] font-bold">{c.label}</p>
                  <p className="text-[11px] text-ink-muted">{c.sub}</p>
                </div>
              ))}
              {(["top", "bottom"] as const).map((pos) =>
                COLUMNS.map((c) => {
                  const cell = pillars[c.key]?.[pos];
                  if (!cell)
                    return (
                      <div key={c.key + pos} className="flex h-[96px] items-center justify-center rounded-[12px] bg-black/[0.04] text-[12px] text-ink-muted">
                        모름
                      </div>
                    );
                  return (
                    <button
                      key={c.key + pos}
                      type="button"
                      onClick={() => setSel({ col: c, pos, cell })}
                      aria-label={`${c.label} ${pos === "top" ? "윗칸" : "아랫칸"} ${ELEMENTS[cell.element].name} ${cell.read}${cell.isMe ? " (나)" : ""}`}
                      className={`relative flex h-[96px] flex-col items-center justify-center rounded-[12px] ${CELL_BG[cell.element]} ${cell.isMe ? "border-2 border-primary-dark" : ""}`}
                    >
                      {cell.isMe && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-primary px-2 text-[10px] leading-4 font-bold text-white">
                          나
                        </span>
                      )}
                      <Image src={ELEMENTS[cell.element].image} alt="" width={64} height={64} className="h-9 w-9 object-contain" />
                      <span className="mt-1 text-[14px] font-bold" style={{ color: ELEMENTS[cell.element].color }}>
                        {ELEMENTS[cell.element].name}
                      </span>
                      <span className="text-[11px] text-ink-sub">{cell.read}</span>
                    </button>
                  );
                }),
              )}
            </div>
            <p className="mt-3 text-center text-[11px] text-ink-muted">윗칸: 겉으로 보이는 나 · 아랫칸: 나를 받쳐 주는 힘</p>
            <section className="mt-6 rounded-[16px] border border-line px-4 py-4">
              <p className="text-[12px] text-ink-sub">이 표를 한 줄로 읽으면</p>
              <p className="mt-1.5 text-[15px] leading-[1.55] font-bold">
                {total}칸 중 {sorted[0].n}칸이 {josa(most, "이에요", "예요")}.
                <br />
                {ME_TEXT[meEl].short}
              </p>
              {empties.length > 0 && (
                <p className="mt-3 text-[15px] leading-[1.55] font-bold">
                  {josa(empties.join("과 "), "은", "는")} 없어서 {ELEMENT_DESC[sorted[sorted.length - 1].key]}
                </p>
              )}
            </section>
            <p className="mt-6 text-center text-[12px] text-ink-muted">칸을 누르면 뜻을 알려 줘요</p>
            <button type="button" onClick={() => setTraditional(true)} className="mx-auto mt-3 text-[14px] font-bold text-primary-dark">
              전통 표로 보기 ›
            </button>
          </>
        )}

        {page === 1 && (
          <>
            <h1 className="mt-4 text-center text-[24px] font-bold">{total}칸을 세어 보면</h1>
            <p className="mt-2 text-center text-[13px] text-ink-sub">
              {empties.length
                ? `${josa(most, "이", "가")} 가장 많고, ${josa(empties.join("과 "), "은", "는")} 없어요. 없다고 나쁜 건 아니에요.`
                : `${josa(most, "이", "가")} 가장 많아요. 다섯 기운이 모두 있어요.`}
            </p>
            <ul className="mt-5 space-y-3">
              {sorted.map(({ key, n }) => (
                <li key={key} className="flex rounded-[16px] border border-line px-4 py-3.5">
                  <div className="flex-1">
                    <p className="text-[15px] font-bold">
                      {ELEMENTS[key].name} <span className={n ? "text-primary-dark" : "font-normal text-ink-muted"}>{n}칸</span>
                    </p>
                    <p className="mt-2 text-[14px]">{ELEMENTS[key].power}</p>
                    <p className="mt-1 text-[13px] text-ink-sub">{(n ? COUNT_HAS[key] : COUNT_NONE[key]) ?? ELEMENTS[key].meaning}</p>
                  </div>
                  <div className="flex gap-1 pt-0.5">
                    {n ? (
                      Array.from({ length: n }, (_, i) => (
                        <Image key={i} src={ELEMENTS[key].image} alt="" width={48} height={48} className="h-7 w-7 object-contain" />
                      ))
                    ) : (
                      <span className="h-7 w-7 rounded-full border border-dashed border-line" aria-hidden="true" />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {page === 2 && (
          <>
            <h1 className="mt-4 text-center text-[24px] font-bold">기운끼리의 관계</h1>
            <p className="mt-2 text-center text-[13px] text-ink-sub">‘나’인 {josa(me, "을", "를")} 기준으로 다른 기운을 읽어요.</p>
            <ul className="mt-5 space-y-3">
              {(["same", "resource", "wealth", "output", "officer"] as const).map((r) => {
                const key = (Object.keys(ELEMENTS) as ElementKey[]).find((k) => relationOf(meEl, k) === r)!;
                const n = counts.find((c) => c.key === key)!.n;
                return (
                  <li key={r} className="flex items-center gap-4 rounded-[16px] border border-line px-4 py-4">
                    <Image
                      src={ELEMENTS[key].image}
                      alt=""
                      width={64}
                      height={64}
                      className={`h-12 w-12 shrink-0 object-contain ${n ? "" : "opacity-40 grayscale"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold">
                        {ELEMENTS[key].name} · {RELATION[r].label}
                      </p>
                      <p className="mt-1 text-[13px] text-ink-sub">{n ? RELATION[r].text : RELATION[r].none}</p>
                    </div>
                    <span className={`self-start text-[13px] font-bold ${n ? "text-primary-dark" : "text-ink-muted"}`}>{n}칸</span>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className="mt-auto pt-8">
          {page < 2 ? (
            <Button onClick={() => setPage(page + 1)}>다음</Button>
          ) : (
            <Button onClick={() => router.push(`/chat/room?q=${encodeURIComponent("내 사주 표를 쉽게 풀어 줘")}`)}>{name}에게 더 물어보기</Button>
          )}
        </div>
      </div>

      <BottomSheet open={!!sel} onClose={() => setSel(null)}>
        {sel && (
          <>
            <div className="flex items-center gap-3">
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] ${CELL_BG[sel.cell.element]}`}>
                <Image src={ELEMENTS[sel.cell.element].image} alt="" width={64} height={64} className="h-10 w-10 object-contain" />
              </div>
              <div>
                <h2 className="text-[18px] font-bold">
                  {sel.cell.isMe ? "이 칸이 바로 ‘나’예요" : `${sel.col.label}의 ${sel.pos === "top" ? "윗칸" : "아랫칸"}`}
                </h2>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  {sel.col.label} · {sel.pos === "top" ? "윗칸" : "아랫칸"} | {sel.cell.read}({sel.cell.hanja})
                </p>
              </div>
            </div>
            <div className="mt-5 space-y-4 text-[14px] leading-[1.65] text-ink-sub">
              {sel.cell.isMe ? (
                <>
                  <p>
                    사주에서 이 칸은 ‘나 자신’을 대표해요.
                    <br />
                    태어난 날의 윗글자인 ‘{sel.cell.read}({sel.cell.hanja})’{has(sel.cell.read) ? "을" : "를"}
                    <br />
                    나를 읽는 기준으로 삼아요.
                  </p>
                  <p>
                    {josa(sel.cell.read, "은", "는")} <span className="font-bold text-primary-dark">{ME_TEXT[sel.cell.element].image}</span>
                    {has(ME_TEXT[sel.cell.element].image) ? "이에요" : "예요"}.
                    <br />
                    {ME_TEXT[sel.cell.element].short}
                  </p>
                  <p>
                    한마디로, 내 기본 기운은 ‘<span className="font-bold text-primary-dark">{ELEMENTS[sel.cell.element].name}</span>’로 읽어요.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    {josa(sel.col.label, "은", "는")} ‘{sel.col.sub}’{has(sel.col.sub) ? "을" : "를"} 보여 줘요.{" "}
                    {sel.pos === "top" ? "윗칸은 겉으로 드러나는 모습" : "아랫칸은 나를 받쳐 주는 힘"}이에요.
                  </p>
                  <p>
                    이 칸은 <span className="font-bold text-primary-dark">{ELEMENTS[sel.cell.element].name}</span> 기운이에요.{" "}
                    {ELEMENTS[sel.cell.element].meaning}
                  </p>
                  <p>
                    ‘나’와는 <span className="font-bold text-primary-dark">{sel.cell.tenGod}</span> 사이로,{" "}
                    {TEN_GODS.find((t) => t.name.includes(sel.cell.tenGod))?.text}이에요.
                  </p>
                </>
              )}
            </div>
            <Button className="mt-6" onClick={() => setSel(null)}>
              확인
            </Button>
          </>
        )}
      </BottomSheet>
    </main>
  );
}
