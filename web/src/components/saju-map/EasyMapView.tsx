"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import { ELEMENT_STYLE, type EasyCell, type EasyMap, type ElementKey } from "@/lib/sajuMap";
import { callName } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { ElementIcon } from "./parts";
import MapHeader from "./MapHeader";
import { mapChatUrl, useMapState, useMapSwipe } from "./navigation";
import styles from "./saju-map.module.css";

function Arrow({ small = false }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 74 26" className={small ? styles.smallArrow : styles.arrow} aria-hidden="true">
      <path d="M1 13h71m-6-6 7 6-7 6" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function EnergyBox({ element, caption, me }: { element: ElementKey; caption: string; me?: boolean }) {
  return (
    <div className={styles.energyBox}>
      <div className={`${styles.energyIcon} ${ELEMENT_STYLE[element].bg} ${me ? styles.meCell : ""}`}>
        {me && <span className={styles.me}>나</span>}
        <ElementIcon element={element} className="h-9 w-9" />
        <span className={styles.elementName}>{ELEMENT_STYLE[element].name}</span>
      </div>
      <span className={styles.caption}>{caption}</span>
    </div>
  );
}

function FlowDiagram({ from, to, children }: { from: ElementKey; to: ElementKey; children: ReactNode }) {
  return (
    <>
      <div className={styles.smallDiagram}>
        <div className={styles.smallElement}>
          <ElementIcon element={from} className="h-9 w-9" />
          <span className={styles.smallElementName}>{ELEMENT_STYLE[from].name}</span>
        </div>
        {from === to ? <span className={styles.smallArrow}>+</span> : <Arrow small />}
        <div className={styles.smallElement}>
          <ElementIcon element={to} className="h-9 w-9" />
          <span className={styles.smallElementName}>{ELEMENT_STYLE[to].name}</span>
        </div>
      </div>
      <p className={styles.flowBody}>{children}</p>
    </>
  );
}

function CellSheet({ cell, onClose }: { cell: EasyCell; onClose: () => void }) {
  const closeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.querySelector("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, [onClose]);
  if (!cell.element || !cell.reading) return null;
  return (
    <div className={styles.sheetBackdrop} onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-labelledby="saju-cell-title" className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <h2 id="saju-cell-title" className={styles.sheetTitle}>
          <ElementIcon element={cell.element} className="h-14 w-14" />
          {cell.reading.title}
        </h2>
        <p className={styles.sheetBody}>{cell.reading.body}</p>
        {cell.reading.caution && (
          <>
            <h3 className={styles.sheetCaution}>이것만 조심해요</h3>
            <p className="mt-1 text-[16px] leading-6 whitespace-pre-line">{cell.reading.caution}</p>
          </>
        )}
        <div className={styles.sheetButton} ref={closeRef}>
          <Button onClick={onClose}>확인</Button>
        </div>
      </section>
    </div>
  );
}

export default function EasyMapView({ map }: { map: EasyMap }) {
  const router = useRouter();
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const [page, setPage] = useMapState<number>("easy-page", 0);
  const [selection, setSelection] = useMapState<string | null>("easy-cell", null);
  const [decade, setDecade] = useMapState<number | null>("easy-decade", null);
  const { table, energy, flow, life } = map;
  const steps = energy.length ? [0, 1, 2, 3] : [0, 2, 3];
  const index = Math.max(0, Math.min(steps.length - 1, page));
  const step = steps[index];
  const me = table.columns[table.me.column][table.me.row].element!;
  const di = Math.max(0, Math.min(flow.decade.options.length - 1, decade ?? flow.decade.current));
  const selectedDecade = flow.decade.options[di];
  const selectedCell = selection
    ? (() => {
        const [c, row] = selection.split(".");
        return table.columns[Number(c)]?.[row as "top" | "bottom"];
      })()
    : null;
  const swipe = useMapSwipe((direction) => {
    if (!selectedCell) setPage(Math.max(0, Math.min(steps.length - 1, index + direction)));
  });
  const ask = () =>
    router.push(
      mapChatUrl({
        title: "생활 속의 내 사주",
        summary: life.rows.map((r) => r.text).join(" "),
        question: "내 사주를 일상에서 어떻게 활용하면 좋을까?",
        source: "life",
      }),
    );
  return (
    <main className={styles.screen} {...swipe}>
      <MapHeader view="easy" />
      <nav className={styles.dots} aria-label="사주맵 페이지">
        {steps.map((_, i) => (
          <button
            type="button"
            key={i}
            aria-label={`${i + 1}페이지`}
            aria-current={i === index ? "step" : undefined}
            className={`${styles.dot} ${i === index ? styles.dotActive : ""}`}
            onClick={() => setPage(i)}
          />
        ))}
      </nav>
      <div className={styles.content} style={step === 1 || step === 3 ? { paddingTop: 7 } : undefined}>
        {step === 0 && (
          <>
            <h1 className={styles.headline}>{table.headline}</h1>
            {table.summary && (
              <section className={styles.summary}>
                <h2 className={styles.summaryTitle}>{table.summary.title}</h2>
                <p className={styles.summaryBody}>{table.summary.body}</p>
              </section>
            )}
            <div className={styles.easyTable}>
              <div className={styles.columnLabels}>
                {table.columns.map((c) => (
                  <div key={c.label}>
                    <p className={styles.columnTitle}>{c.label}</p>
                    <p className={styles.columnSub}>{c.sub}</p>
                  </div>
                ))}
              </div>
              <div className={styles.easyGrid}>
                {(["top", "bottom"] as const).flatMap((row) =>
                  table.columns.map((c, i) => {
                    const it = c[row];
                    const isMe = table.me.column === i && table.me.row === row;
                    return it.element ? (
                      <button
                        type="button"
                        key={`${i}.${row}`}
                        disabled={!it.reading}
                        onClick={() => setSelection(`${i}.${row}`)}
                        aria-label={`${c.label} ${row === "top" ? "윗칸" : "아랫칸"} ${ELEMENT_STYLE[it.element].name} ${it.ko}${isMe ? " 나" : ""}`}
                        className={`${styles.easyCell} ${ELEMENT_STYLE[it.element].bg} ${isMe ? styles.meCell : ""}`}
                      >
                        {isMe && <span className={styles.me}>나</span>}
                        <ElementIcon element={it.element} className="h-9 w-9" />
                        <span className={styles.elementName}>{ELEMENT_STYLE[it.element].name}</span>
                        <span className={styles.elementKo}>{it.ko}</span>
                      </button>
                    ) : (
                      <div key={`${i}.${row}`} className={`${styles.easyCell} ${styles.unknown}`} aria-label={`${c.label} 모름`}>
                        ?
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
            {table.note && <p className={styles.note}>{table.note}</p>}
            <section className={styles.guide} style={table.note ? { marginTop: 12 } : undefined}>
              <h2 className={styles.guideTitle}>이 표는 이렇게 읽어요</h2>
              <p className={styles.guideBody}>
                세로 한 줄이 태어난 시간·날·달·해예요.
                <br />
                {table.note ? "시간을 제외한 여섯 글자의 기운을 먼저 살펴봐요." : "그림은 불, 나무, 쇠처럼 자연에 빗댄 기운이에요."}
                <br />
                ‘나’ 칸이 나를 가장 잘 보여 줘요. 여기부터 눌러 보세요.
              </p>
            </section>
          </>
        )}
        {step === 1 && (
          <>
            <h1 className={styles.centerTitle}>내 사주 속 기운</h1>
            {energy.map((e, i) => (
              <section key={e.title} className={styles.energySection}>
                <h2 className={styles.energyTitle}>{i === 0 && !e.from.me ? "나에게 힘이 되는 기운" : "내가 다루는 기운"}</h2>
                <div className={styles.energyDiagram}>
                  <EnergyBox {...e.from} />
                  <Arrow />
                  <EnergyBox {...e.to} />
                </div>
                <p className={styles.energyBody}>{e.text}</p>
              </section>
            ))}
          </>
        )}
        {step === 2 && (
          <>
            <h1 className={styles.headline}>시기별 흐름</h1>
            <section className={styles.flowSection}>
              <h2 className={styles.flowHeading}>10년의 흐름</h2>
              <div className={styles.flowOptions} role="tablist" aria-label="10년의 흐름">
                {flow.decade.options.map((o, i) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={i === di}
                    className={`${styles.flowOption} ${i === di ? styles.flowOptionActive : ""}`}
                    key={o.range}
                    onClick={() => setDecade(i)}
                  >
                    {o.range}
                  </button>
                ))}
              </div>
              <FlowDiagram from={me} to={selectedDecade.element ?? me}>
                {selectedDecade.body}
              </FlowDiagram>
            </section>
            {(
              [
                ["올해의 흐름", flow.year],
                ["이번 달의 흐름", flow.month],
              ] as const
            ).map(([heading, f]) => (
              <section key={heading} className={styles.flowSection}>
                <div className={styles.flowHeader}>
                  <h2 className={styles.flowHeading}>{heading}</h2>
                  <span className={styles.flowLabel}>{f.label}</span>
                </div>
                <FlowDiagram from={me} to={f.element}>
                  {f.body}
                </FlowDiagram>
              </section>
            ))}
          </>
        )}
        {step === 3 && (
          <>
            <h1 className={styles.centerTitle}>내 사주, 일상에 활용해요</h1>
            <section className={styles.lifeScene}>
              <p className={styles.lifeHeadline}>{life.headline}</p>
              <div className={styles.lifeCharacter}>
                <Image src="/images/saju-map/character-glow.svg" alt="" width={260} height={275} className="absolute -top-[35px] -left-[43px] max-w-none" />
                {character &&
                  (character.zodiac === "rat" && character.element === "water" ? (
                    <Image src="/images/saju-map/rat-water-scene.png" alt="쥐 캐릭터" width={185} height={201} className="relative" />
                  ) : (
                    <CharacterImage zodiac={character.zodiac} element={character.element} size={184} className="relative" />
                  ))}
              </div>
            </section>
            <div className={styles.lifeRows}>
              {life.rows.map((r, i) => (
                <section key={r.label}>
                  <div className={styles.lifeRowHeader}>
                    <strong>{i === 0 ? "진짜 나" : `${flow.month.label}의 흐름`}</strong>
                    {i === 0 && (
                      <button
                        type="button"
                        className={styles.lifeRowLink}
                        onClick={() => {
                          setPage(Math.max(0, steps.indexOf(1)));
                          setSelection(null);
                        }}
                      >
                        {r.tag}
                      </button>
                    )}
                  </div>
                  <p className={styles.lifeRowBody}>{r.text}</p>
                </section>
              ))}
            </div>
            <section className={styles.todo}>
              <h2 className={styles.todoTitle}>이번 달, 이렇게 해봐요</h2>
              <p className={styles.todoBody}>{life.todo.body}</p>
            </section>
          </>
        )}
      </div>
      <div className={`${styles.footer} ${step === 3 ? styles.lifeFooter : ""}`}>
        {step === 3 ? (
          <>
            <Button onClick={ask}>{name}에게 물어보기</Button>
            <Button variant="outline" onClick={() => router.push("/home")}>
              홈으로
            </Button>
          </>
        ) : (
          <Button onClick={() => setPage(index + 1)}>다음</Button>
        )}
      </div>
      {selectedCell?.reading && <CellSheet cell={selectedCell} onClose={() => setSelection(null)} />}
    </main>
  );
}
