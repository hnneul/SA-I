"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import { ElementIcon, MeTag, PageDots, PageTitle, Rich, SwitchView } from "@/components/saju-map/parts";
import { SajuError, SajuLoading } from "@/components/saju-map/Status";
import { callName } from "@/lib/format";
import { ELEMENT_STYLE, type EasyCell, type EasyMap } from "@/lib/sajuMap";
import { useAppState } from "@/lib/store";
import { fetchEasyMap } from "@/mocks/sajuMap";

// F-11 나의 사주 맵 · 쉬운 버전 (Figma 사주 맵 쉬운 버전 4)
// 계산 중 → ① 내 사주 표 → ② 내 사주 속 기운 → ③ 시기별 흐름 → ④ 생활 속의 내 사주
// 글자와 문구는 모두 백엔드가 보내 준 내용을 그대로 띄움
export default function SajuMapEasyPage() {
  const router = useRouter();
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const [map, setMap] = useState<EasyMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [cell, setCell] = useState<EasyCell | null>(null);
  const [decade, setDecade] = useState<number | null>(null);
  const pager = useRef<HTMLDivElement>(null);

  const load = () => {
    setFailed(false);
    setMap(null);
    fetchEasyMap()
      .then(setMap)
      .catch(() => setFailed(true));
  };
  useEffect(load, []);

  if (failed) return <SajuError title="나의 사주 맵" onRetry={load} />;
  if (!map) return <SajuLoading sub="태어난 날과 시간으로 8칸을 채우는 중이에요" />;

  const { table, energy, flow, life } = map;
  const d = flow.decade;
  const di = decade ?? d.current;
  const opt = d.options[di];
  const steps = energy.length ? [0, 1, 2, 3] : [0, 2, 3]; // ② 후보가 없으면 건너뜀
  const go = (i: number) => pager.current?.scrollTo({ left: i * pager.current.clientWidth, behavior: "smooth" });

  return (
    <main className="flex h-dvh flex-col">
      <Header back onBack={() => router.push("/home")} title="나의 사주 맵" right={<SwitchView to="table" />} />
      <PageDots total={steps.length} page={page} onSelect={go} />

      {/* 장 넘기기: 가로 스크롤 + scroll-snap (터치 스와이프·트랙패드·점·다음 버튼) */}
      <div
        ref={pager}
        onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {steps.includes(0) && (
          <section className={SLIDE}>
            <PageTitle>내 사주 표</PageTitle>
            <div className="mt-5 grid grid-cols-4 gap-2">
              {table.columns.map((c) => (
                <div key={c.label} className="text-center">
                  <p className="text-[12px] font-bold">{c.label}</p>
                  <p className="text-[10px] text-ink-sub">{c.sub}</p>
                </div>
              ))}
              {(["top", "bottom"] as const).map((row) =>
                table.columns.map((c, i) => {
                  const it = c[row];
                  const me = table.me.column === i && table.me.row === row;
                  if (!it.element)
                    return (
                      <div
                        key={`${row}${i}`}
                        aria-label={`${c.label} ${row === "top" ? "윗칸" : "아랫칸"} 모름`}
                        className="flex h-[82px] items-center justify-center rounded-[14px] bg-[#f2f3f3] text-[20px] font-bold text-ink-sub"
                      >
                        ?
                      </div>
                    );
                  const st = ELEMENT_STYLE[it.element];
                  return (
                    <button
                      key={`${row}${i}`}
                      type="button"
                      disabled={!it.detail}
                      onClick={() => setCell(it)}
                      aria-label={`${c.label} ${row === "top" ? "윗칸" : "아랫칸"} ${st.name} ${it.ko}${me ? " (나)" : ""}`}
                      className={`relative flex h-[82px] flex-col items-center justify-center rounded-[14px] ${st.bg} ${me ? "border-2 border-primary-dark" : ""}`}
                    >
                      {me && <MeTag className="-top-2 left-1" />}
                      <ElementIcon element={it.element} className="h-7 w-7" />
                      <span className="mt-0.5 text-[15px] font-bold">{st.name}</span>
                      <span className="text-[11px] text-ink-sub">{it.ko}</span>
                    </button>
                  );
                }),
              )}
            </div>
            {table.note && <p className="mt-3 text-center text-[12px] text-ink-sub">{table.note}</p>}
            <div className="mt-8 rounded-[16px] border border-line px-4 py-4">
              <p className="text-[15px] font-bold">사주 표 읽는 법</p>
              <p className="mt-2 text-[13px] leading-[1.65] text-ink-sub">
                네 기둥에 두 글자씩, 모두 여덟 글자예요.
                <br />
                윗줄은 천간, 아랫줄은 지지라고 해요.
                <br />
                처음이라면 <strong className="font-bold text-primary-dark">‘나’ 표시가 있는 칸</strong>부터 눌러 보세요.
              </p>
            </div>
          </section>
        )}

        {steps.includes(1) && (
          <section className={SLIDE}>
            <PageTitle>내 사주 속 기운</PageTitle>
            {energy.map((e, i) => (
              <section key={e.title} className={`py-6 text-center ${i ? "border-t border-line" : ""}`}>
                <h2 className="text-[15px] font-bold">{e.title}</h2>
                <div className="mt-4 flex items-start justify-center gap-4">
                  <EnergyBox {...e.from} />
                  <svg viewBox="0 0 64 12" className="mt-[26px] h-3 w-16 shrink-0 text-primary-dark" aria-hidden="true">
                    <path d="M0 6h60M55 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <EnergyBox {...e.to} />
                </div>
                <p className="mt-6 text-[13px] leading-[1.6] whitespace-pre-line text-ink">{e.text}</p>
              </section>
            ))}
          </section>
        )}

        {steps.includes(2) && (
          <section className={SLIDE}>
            <PageTitle>시기별 흐름</PageTitle>
            <section className="mt-5 border-b border-line pb-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold">10년의 흐름</h2>
                <span className="text-[12px] text-ink-sub">{d.label}</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {d.options.map((o, i) => (
                  <button
                    key={o.range}
                    type="button"
                    disabled={!o.ganji}
                    aria-pressed={i === di}
                    onClick={() => setDecade(i)}
                    className={`flex min-h-[40px] flex-col items-center justify-center rounded-[10px] px-1 py-1.5 text-[12px] ${i === di ? "bg-[#e8eef6] font-bold text-[#2b3f5c]" : "bg-[#f2f3f3] text-ink-sub"}`}
                  >
                    {o.range}
                    {i === di && o.ganji && <span>{o.ganji}</span>}
                  </button>
                ))}
              </div>
              {opt.title && (
                <>
                  <p className="mt-4 text-[14px] font-bold">{opt.title}</p>
                  <p className="mt-1 text-[13px] leading-[1.6] whitespace-pre-line text-ink-sub">{opt.body}</p>
                </>
              )}
            </section>
            <FlowRow heading="올해의 흐름" {...flow.year} />
            <FlowRow heading="이번 달의 흐름" {...flow.month} last />
          </section>
        )}

        {steps.includes(3) && (
          <section className={SLIDE}>
            <PageTitle>생활 속의 내 사주</PageTitle>
            <div className="relative mt-4 flex h-[170px] items-center border-b border-line">
              <p className="relative z-10 text-[21px] leading-[1.45] font-bold whitespace-pre-line">{life.headline}</p>
              <div className="absolute -top-2 right-0 h-[180px] w-[180px]">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{ background: "radial-gradient(circle, rgba(215,250,200,0.9) 0%, rgba(255,255,255,0) 68%)" }}
                />
                {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={170} className="relative" />}
              </div>
            </div>
            <div className="mt-4 space-y-4">
              {life.rows.map((r) => (
                <div key={r.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-ink-sub">{r.label}</span>
                    <span className="text-ink-sub">{r.tag}</span>
                  </div>
                  <p className="mt-1 text-[15px]">{r.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-[16px] bg-[#f4f5f5] px-4 py-4">
              <p className="text-[13px] font-bold">{life.todo.title}</p>
              <p className="mt-1.5 text-[13px] leading-[1.6] whitespace-pre-line">{life.todo.body}</p>
            </div>
          </section>
        )}

      </div>

      <div className="px-6 pt-3 pb-8">
        {page < steps.length - 1 ? (
          <Button onClick={() => go(page + 1)}>다음</Button>
        ) : (
          <Button onClick={() => router.push("/chat/room")}>{name}에게 더 물어보기</Button>
        )}
      </div>

      <BottomSheet open={!!cell} onClose={() => setCell(null)}>
        {cell?.detail && (
          <>
            <div className="flex items-center gap-3">
              {cell.element && <ElementIcon element={cell.element} className="h-11 w-11" />}
              <div>
                <h2 className="text-[17px] font-bold">{cell.detail.title}</h2>
                <p className="mt-0.5 text-[12px] text-ink-sub">{cell.detail.sub}</p>
              </div>
            </div>
            <div className="mt-5 space-y-4 text-[13px] leading-[1.65] whitespace-pre-line">
              {cell.detail.paragraphs.map((p, i) => (
                <p key={i}>
                  <Rich parts={p} />
                </p>
              ))}
            </div>
            <Button className="mt-6" onClick={() => setCell(null)}>
              확인
            </Button>
          </>
        )}
      </BottomSheet>
    </main>
  );
}

const SLIDE = "w-full shrink-0 snap-start overflow-y-auto px-6 pb-4";

function EnergyBox({ glyph, element, caption, me }: EasyMap["energy"][number]["from"]) {
  const st = ELEMENT_STYLE[element];
  return (
    <div className="flex w-[100px] flex-col items-center">
      <div
        className={`relative flex h-[64px] w-[64px] flex-col items-center justify-center rounded-[12px] ${st.bg} ${me ? "border-2 border-primary-dark" : ""}`}
      >
        {me && <MeTag className="-top-2 -left-1" />}
        <ElementIcon element={element} className="h-6 w-6" />
        <span className={`mt-0.5 text-[13px] font-bold ${st.text}`}>{glyph}</span>
      </div>
      <span className="mt-2 text-[11px] text-ink-sub">{caption}</span>
    </div>
  );
}

function FlowRow({ heading, label, hanja, ko, element, title, body, last = false }: EasyMap["flow"]["year"] & { heading: string; last?: boolean }) {
  const st = ELEMENT_STYLE[element];
  return (
    <section className={`py-5 ${last ? "" : "border-b border-line"}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold">{heading}</h2>
        <span className="text-[12px] text-ink-sub">{label}</span>
      </div>
      <div className="mt-3 flex gap-3">
        <div className={`flex h-[64px] w-[64px] shrink-0 flex-col items-center justify-center rounded-[12px] ${st.bg}`}>
          <span className={`text-[20px] leading-tight font-bold ${st.text}`}>{hanja}</span>
          <span className="text-[11px] text-ink-sub">{ko}</span>
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-bold">{title}</p>
          <p className="mt-1 text-[13px] leading-[1.6] whitespace-pre-line text-ink-sub">{body}</p>
        </div>
      </div>
    </section>
  );
}
