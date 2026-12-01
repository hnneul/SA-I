"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { Donut, ElementIcon, GlyphBox, InfoCard, LuckStrip, PageDots, PageTitle, SwitchView } from "@/components/saju-map/parts";
import { SajuError, SajuLoading } from "@/components/saju-map/Status";
import { ELEMENT_STYLE, type TraditionalMap } from "@/lib/sajuMap";
import { fetchTraditionalMap } from "@/mocks/sajuMap";

// F-11 사주 맵 · 전통표 (Figma 사주 맵 시안 3 · 전통 만세력 6장)
// 계산 중 → ① 내 사주 표 → ② 글자의 역할 → ③ 글자 사이 관계 → ④ 많은 기운 → ⑤ 10년의 흐름 → ⑥ 해와 달의 흐름
// 글자와 문구는 모두 백엔드가 보내 준 내용을 그대로 띄움

// 십성 도넛 색 (진한 청록 → 연한 청록)
const GOD_COLORS = ["#13b892", "#3fcca8", "#6fd8bd", "#9fe5d2", "#c8f1e6"];
// 궁성 칸 색 (시주·일주·월주·연주), 강조 칸은 진하게
const PALACE_BG = ["bg-[#c3efe2]", "bg-[#c3efe2]", "bg-[#c3efe2]", "bg-[#e3f8f1]"];

export default function SajuTablePage() {
  const router = useRouter();
  const [map, setMap] = useState<TraditionalMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);

  const load = () => {
    setFailed(false);
    setMap(null);
    fetchTraditionalMap()
      .then(setMap)
      .catch(() => setFailed(true));
  };
  useEffect(load, []);

  if (failed) return <SajuError title="전통 만세력" onRetry={load} />;
  if (!map) return <SajuLoading />;

  const { table, roles, relations, balance, decades, yearsMonths } = map;
  const last = page === 5;

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back onBack={() => (page > 0 ? setPage(page - 1) : router.back())} title="전통 만세력" right={<SwitchView to="easy" />} />
      <PageDots total={6} page={page} />

      <div className="flex flex-1 flex-col px-6 pb-8">
        {page === 0 && (
          <>
            <PageTitle>내 사주 표</PageTitle>
            <div className="mt-5 flex items-center gap-4 rounded-[16px] border border-[#8fe0c8] bg-[#f4fcf9] px-4 py-4">
              <span className="text-[17px] font-bold text-primary-dark">{table.ilju}</span>
              <span className="text-[13px]">{table.iljuDesc}</span>
            </div>
            <div className="mt-6 rounded-[16px] border border-[#8fe0c8] bg-[#f4fcf9] px-2 py-2">
              <TableRow label="기둥">
                {table.pillars.map((p) => (
                  <span key={p.name} className="flex h-[30px] items-center justify-center rounded-full bg-[#1ec4a0] text-[12px] font-bold text-white">
                    {p.name}
                  </span>
                ))}
              </TableRow>
              <TableRow label="천간">
                {table.pillars.map((p) => (
                  <GlyphBox key={p.name} glyph={p.stem} className="h-[52px]" />
                ))}
              </TableRow>
              <TableRow label="십성" text={table.pillars.map((p) => p.stemGod)} />
              <TableRow label="지지">
                {table.pillars.map((p) => (
                  <GlyphBox key={p.name} glyph={p.branch} className="h-[52px]" />
                ))}
              </TableRow>
              <TableRow label="십성" text={table.pillars.map((p) => p.branchGod)} />
              <TableRow label="지장간" text={table.pillars.map((p) => p.hidden)} line />
              <TableRow label="12운성" text={table.pillars.map((p) => p.twelve)} line />
              <TableRow label="12신살" text={table.pillars.map((p) => p.sinsal)} line />
            </div>
            <div className="mt-6 rounded-[16px] border border-line px-4 py-4">
              <p className="text-[15px] font-bold">표 읽는 법</p>
              <ul className="mt-2 space-y-0.5 text-[13px] leading-[1.6] text-ink-sub">
                {table.howTo.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </>
        )}

        {page === 1 && (
          <>
            <PageTitle>{roles.title}</PageTitle>
            <div className="mt-12 flex items-center justify-center gap-2">
              {roles.chain.map((c, i) => (
                <div key={c.label} className="flex items-center gap-2">
                  {i > 0 && <span className="text-[18px]">→</span>}
                  <div className={`flex h-[64px] w-[68px] flex-col items-center justify-center rounded-[14px] ${ELEMENT_STYLE[c.element].bg}`}>
                    <ElementIcon element={c.element} className="h-7 w-7" />
                    <span className="mt-1 text-[11px]">{c.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-12 space-y-3">
              {roles.cards.map((c) => (
                <InfoCard key={c.title} {...c} />
              ))}
            </div>
          </>
        )}

        {page === 2 && (
          <>
            <PageTitle>{relations.title}</PageTitle>
            <div className="mt-5">
              <InfoCard {...relations.card} tone="gray" />
            </div>
            <h2 className="mt-7 text-[17px] font-bold">{relations.sinsal.title}</h2>
            <p className="mt-1 text-[13px] text-ink-sub">{relations.sinsal.desc}</p>
            <div className="mt-3 rounded-[16px] border border-line px-4 py-1">
              {relations.sinsal.rows.map((r, i) => (
                <div key={r.pillar} className={`flex gap-4 py-2.5 text-[12px] ${i ? "border-t border-line" : ""}`}>
                  <span className="shrink-0 font-bold text-primary-dark">{r.pillar}</span>
                  <span className="text-ink-sub">{r.text}</span>
                </div>
              ))}
            </div>
            <h2 className="mt-7 text-[17px] font-bold">{relations.palaces.title}</h2>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {relations.palaces.items.map((p, i) => {
                const on = i === relations.palaces.highlight;
                return (
                  <div
                    key={p.pillar}
                    className={`flex flex-col items-center rounded-[14px] py-2.5 text-center ${on ? "bg-[#14c49b] text-white" : `${PALACE_BG[i]} text-ink`}`}
                  >
                    <span className={`text-[11px] ${on ? "" : "text-ink-sub"}`}>{p.pillar}</span>
                    <span className="mt-0.5 text-[14px] font-bold">{p.name}</span>
                    <span className={`mt-0.5 text-[10px] ${on ? "" : "text-ink-sub"}`}>{p.desc}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {page === 3 && (
          <>
            <PageTitle>{balance.title}</PageTitle>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <ChartCard
                title={balance.elements.title}
                center={balance.elements.center}
                sub={balance.elements.centerSub}
                items={balance.elements.items.map((it) => ({ label: it.label, percent: it.percent, color: ELEMENT_STYLE[it.element].chart }))}
              />
              <ChartCard
                title={balance.gods.title}
                center={balance.gods.center}
                sub={balance.gods.centerSub}
                items={balance.gods.items.map((it, i) => ({ label: it.label, percent: it.percent, color: GOD_COLORS[i % GOD_COLORS.length] }))}
              />
            </div>
            <div className="mt-5 space-y-3">
              {balance.cards.map((c) => (
                <InfoCard key={c.title} {...c} />
              ))}
            </div>
          </>
        )}

        {page === 4 && (
          <>
            <PageTitle>{decades.title}</PageTitle>
            <div className="mt-12 flex items-end justify-between">
              <h2 className="text-[17px] font-bold">{decades.label}</h2>
              <span className="text-[11px] text-ink-sub">{decades.note}</span>
            </div>
            <div className="mt-2">
              <LuckStrip columns={decades.columns} current={decades.current} scroll />
            </div>
            <div className="mt-12">
              <InfoCard {...decades.card} tone="gray" />
            </div>
          </>
        )}

        {page === 5 && (
          <>
            <PageTitle>{yearsMonths.title}</PageTitle>
            {[yearsMonths.years, yearsMonths.months].map((s, i) => (
              <section key={s.label} className={i ? "mt-9" : "mt-8"}>
                <div className="flex items-end justify-between">
                  <h2 className="text-[17px] font-bold">{s.label}</h2>
                  <span className="text-[12px] text-ink-sub">{s.note}</span>
                </div>
                <div className="mt-2">
                  <LuckStrip columns={s.columns} current={s.current} scroll />
                </div>
              </section>
            ))}
          </>
        )}

        <div className="mt-auto pt-8">
          <Button onClick={() => (last ? router.push("/home") : setPage(page + 1))}>{last ? "홈으로 가기" : "다음"}</Button>
        </div>
      </div>
    </main>
  );
}

// 표 한 줄: 왼쪽 이름 + 네 기둥 칸
function TableRow({ label, children, text, line = false }: { label: string; children?: ReactNode; text?: string[]; line?: boolean }) {
  return (
    <div className={`grid grid-cols-[42px_repeat(4,1fr)] items-center gap-1 ${line ? "border-t border-[#d5efe6] py-1.5" : "py-1"}`}>
      <span className="text-center text-[11px] text-ink-sub">{label}</span>
      {children ??
        text?.map((t, i) => (
          <span key={i} className="text-center text-[12px] font-medium">
            {t}
          </span>
        ))}
    </div>
  );
}

function ChartCard({ title, center, sub, items }: { title: string; center: string; sub: string; items: { label: string; percent: number; color: string }[] }) {
  return (
    <div className="flex flex-col items-center rounded-[16px] border border-line px-3 py-4">
      <p className="text-[14px] font-bold">{title}</p>
      <div className="mt-3">
        <Donut items={items} center={center} sub={sub} />
      </div>
      <ul className="mt-3 w-full space-y-1">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5 text-[12px]">
            <span className="h-2 w-2 rounded-full" style={{ background: it.color }} />
            <span className="flex-1 text-ink-sub">{it.label}</span>
            <span>{it.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
