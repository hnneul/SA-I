"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ELEMENT_STYLE, type MapExplanation, type MapSelection, type TraditionalMap } from "@/lib/sajuMap";
import { callName } from "@/lib/format";
import { useAppState } from "@/lib/store";
import MapHeader from "./MapHeader";
import { mapChatUrl, useMapState } from "./navigation";
import styles from "./saju-map.module.css";

const RELATIONS = [
  ["support", "도움받기"],
  ["manage", "힘 쓰기"],
  ["control", "다듬기"],
  ["express", "펼치기"],
  ["pair", "짝 이루기"],
  ["repeat", "반복 보기"],
] as const;
type Period = "decade" | "year" | "month";
const same = (a: MapSelection, b: MapSelection) => a.column === b.column && a.row === b.row;

function PillarTable({
  map,
  compact = false,
  selected,
  highlights,
  onSelect,
  onItem,
  item,
}: {
  map: TraditionalMap;
  compact?: boolean;
  selected?: MapSelection;
  highlights: MapSelection[];
  onSelect?: (s: MapSelection) => void;
  onItem?: (id: string) => void;
  item?: string;
}) {
  const pillars = map.table.pillars;
  return (
    <div className={`${styles.traditionalTable} ${compact ? styles.compactTable : ""}`} aria-label="내 사주표">
      <div className={styles.tableRow}>
        <span className={styles.tableLabel}>기둥</span>
        {pillars.map((p) => (
          <span className={styles.tablePillar} key={p.name}>
            {p.name}
          </span>
        ))}
      </div>
      {(["stem", "branch"] as const).map((row) => (
        <div key={row}>
          <div className={styles.tableRow}>
            <span className={styles.tableLabel}>{row === "stem" ? "천간" : "지지"}</span>
            {pillars.map((p, column) => {
              const g = p[row],
                sel = { column, row };
              const active = selected && same(selected, sel);
              const highlight = highlights.some((s) => same(s, sel));
              return (
                <button
                  type="button"
                  disabled={!g || !onSelect}
                  key={p.name}
                  aria-label={`${p.name} ${row === "stem" ? "천간" : "지지"} ${g?.ko ?? "모름"}`}
                  aria-pressed={!!active}
                  onClick={() => onSelect?.(sel)}
                  style={
                    highlight && item
                      ? { background: { wood: "#ccf9e9", fire: "#ffded6", earth: "#fff1c9", water: "#dceaff", metal: "#deedf2" }[g!.element] }
                      : undefined
                  }
                  className={`${styles.tableGlyph} ${active ? `${ELEMENT_STYLE[g!.element].bg} ${styles.tableGlyphSelected}` : highlight ? styles.tableGlyphHighlight : ""}`}
                >
                  <span
                    className={styles.tableGlyphMain}
                    style={
                      active || (highlight && item)
                        ? { color: { wood: "#187958", fire: "#b33e31", earth: "#8a6516", metal: "#4b5d70", water: "#2f62a8" }[g!.element] }
                        : undefined
                    }
                  >
                    {g ? g.ko + g.hanja : "?"}
                  </span>
                  <span className={styles.tableGlyphSub}>{g ? `${ELEMENT_STYLE[g.element].name}(${g.yinYang})` : ""}</span>
                </button>
              );
            })}
          </div>
          {!compact && (
            <div className={`${styles.tableRow} ${styles.tableMeta}`}>
              <button type="button" className={styles.tableItemLink} onClick={() => onItem?.("gods")}>
                십성
              </button>
              {pillars.map((p, column) => (
                <button
                  type="button"
                  key={p.name}
                  className={`${styles.tableValue} ${item === "gods" && !(column === 1 && row === "stem") && highlights.some((s) => s.column === column && s.row === row) ? styles.tableValueActive : ""}`}
                  onClick={() => onItem?.("gods")}
                >
                  {row === "stem" ? (column === 1 ? "일원" : p.stemGod) : p.branchGod}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {!compact &&
        (
          [
            ["hidden", "지장간"],
            ["twelve", "12운성"],
            ["sinsal", "12신살"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className={`${styles.tableRow} ${styles.tableMeta} ${styles.tableMetaLine}`}>
            <button type="button" className={styles.tableItemLink} onClick={() => onItem?.(`${key}.1`)}>
              {label}
            </button>
            {pillars.map((p, column) => (
              <button
                type="button"
                key={p.name}
                className={`${styles.tableValue} ${item?.startsWith(`${key}.`) && highlights.some((s) => s.column === column && s.row === "branch") ? styles.tableValueActive : ""}`}
                disabled={!p.branch}
                onClick={() => onItem?.(`${key}.${column}`)}
              >
                {p[key]}
              </button>
            ))}
          </div>
        ))}
    </div>
  );
}

function Explanation({ explanation, brand = false }: { explanation: MapExplanation; brand?: boolean }) {
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const router = useRouter();
  return (
    <section className={styles.explanation} aria-live="polite">
      <p className={`${styles.explanationLabel} ${brand ? styles.brandLabel : ""}`}>{explanation.label}</p>
      <h2 className={styles.explanationTitle}>{explanation.title}</h2>
      <p className={styles.explanationBody}>{explanation.body}</p>
      <button
        type="button"
        className={styles.ask}
        onClick={() =>
          router.push(
            mapChatUrl({
              title: explanation.chat?.title ?? explanation.title,
              summary: explanation.chat?.summary ?? explanation.label,
              question: explanation.question,
              source: explanation.label,
            }),
          )
        }
      >
        {name}에게 물어보기 ›
      </button>
    </section>
  );
}

export default function TraditionalMapView({ map }: { map: TraditionalMap }) {
  const reading = map.reading!;
  const [tab, setTab] = useMapState<number>("table-tab", 0);
  const [glyph, setGlyph] = useMapState<MapSelection>("table-glyph", { column: 1, row: "stem" });
  const [item, setItem] = useMapState<string | null>("table-item", null);
  const [relation, setRelation] = useMapState<string>("table-relation", "support");
  const [period, setPeriod] = useMapState<Period>("table-period", "decade");
  const [periodIndices, setPeriodIndices] = useMapState<Partial<Record<Period, number>>>("table-period-index", {});
  const selectedGlyph = map.table.pillars[glyph.column]?.[glyph.row] ? glyph : { column: 1, row: "stem" as const };
  const glyphExplanation = reading.glyphs[`${selectedGlyph.column}.${selectedGlyph.row}`];
  const itemExplanation = item ? reading.items[item] : undefined;
  const selectedRelation = reading.relations.find((r) => r.id === relation) ?? reading.relations[0];
  const periodList = reading.periods[period];
  const periodIndex = Math.max(0, Math.min(periodList.length - 1, periodIndices[period] ?? reading.current[period]));
  const selectedPeriod = periodList[periodIndex];
  const activeTab = tab === 1 && !selectedRelation ? 0 : tab;
  const chooseGlyph = (s: MapSelection) => {
    setGlyph(s);
    setItem(null);
  };
  const me = map.table.pillars[1].stem!;
  return (
    <main className={styles.screen}>
      <MapHeader view="table" />
      <nav className={styles.tabs} role="tablist" aria-label="사주맵 보기">
        {["사주표", "관계 풀이", "시기 풀이"].map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={activeTab === i}
            disabled={i === 1 && !selectedRelation}
            className={`${styles.tab} ${activeTab === i ? styles.tabActive : ""}`}
            onClick={() => setTab(i)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className={styles.traditionalContent}>
        {activeTab === 0 && (
          <>
            <h1 className={styles.traditionalHeading}>{itemExplanation?.heading ?? glyphExplanation.heading ?? `내 사주의 중심, ${me.ko}(${me.hanja})`}</h1>
            <p className={styles.traditionalHint}>글자나 밑줄 친 항목을 눌러 풀이를 확인해요.</p>
            <PillarTable
              map={map}
              selected={itemExplanation ? undefined : selectedGlyph}
              highlights={itemExplanation?.highlights ?? []}
              onSelect={chooseGlyph}
              onItem={setItem}
              item={item ?? undefined}
            />
            <Explanation explanation={itemExplanation ?? glyphExplanation} brand />
          </>
        )}
        {activeTab === 1 && selectedRelation && (
          <>
            <h1 className={styles.traditionalHeading}>{selectedRelation.heading}</h1>
            <p className={styles.relationHint}>궁금한 관계를 선택해 보세요</p>
            <div className={styles.relationOptions} role="tablist" aria-label="관계 선택">
              {RELATIONS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selectedRelation.id === id}
                  disabled={!reading.relations.some((r) => r.id === id)}
                  className={`${styles.relationOption} ${selectedRelation.id === id ? styles.relationOptionActive : ""}`}
                  onClick={() => setRelation(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <PillarTable
              map={map}
              compact
              selected={selectedRelation.id === "pair" || selectedRelation.id === "repeat" ? undefined : { column: 1, row: "stem" }}
              highlights={selectedRelation.highlights}
            />
            <Explanation explanation={selectedRelation} />
          </>
        )}
        {activeTab === 2 && selectedPeriod && (
          <>
            <h1 className={styles.traditionalHeading}>{selectedPeriod.heading}</h1>
            <nav className={`${styles.tabs} ${styles.periodTabs}`} role="tablist" aria-label="시기 선택">
              {(
                [
                  ["decade", "10년 흐름"],
                  ["year", "한 해"],
                  ["month", "한 달"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={period === key}
                  className={`${styles.tab} ${period === key ? styles.tabActive : ""}`}
                  onClick={() => setPeriod(key)}
                >
                  {label}
                </button>
              ))}
            </nav>
            <div className={styles.periodNav}>
              <button
                type="button"
                className={styles.periodArrow}
                aria-label="이전 시기"
                disabled={periodIndex === 0}
                onClick={() => setPeriodIndices({ ...periodIndices, [period]: periodIndex - 1 })}
              >
                <Image src="/images/saju-map/back.svg" alt="" width={24} height={24} />
              </button>
              <p>{selectedPeriod.label}</p>
              <button
                type="button"
                className={styles.periodArrow}
                aria-label="다음 시기"
                disabled={periodIndex === periodList.length - 1}
                onClick={() => setPeriodIndices({ ...periodIndices, [period]: periodIndex + 1 })}
              >
                <Image src="/images/saju-map/back.svg" alt="" width={24} height={24} className="rotate-180" />
              </button>
            </div>
            <PillarTable map={map} compact selected={selectedPeriod.highlights[0]} highlights={selectedPeriod.highlights} />
            <div className={styles.periodCompare}>
              <div>
                <p className={styles.compareCaption}>내 표 · {map.table.pillars[selectedPeriod.natalColumn].name}</p>
                <div className={styles.compareGlyphs}>
                  {(["stem", "branch"] as const).map((row) => {
                    const g = map.table.pillars[selectedPeriod.natalColumn][row];
                    return (
                      <span key={row} className={selectedPeriod.matched.includes(row) ? styles.match : undefined}>
                        {g ? g.ko + g.hanja : "?"}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className={styles.compareCaption}>{selectedPeriod.label}</p>
                <div className={styles.compareGlyphs}>
                  {(["stem", "branch"] as const).map((row) => (
                    <span key={row} className={selectedPeriod.matched.includes(row) ? styles.match : undefined}>
                      {selectedPeriod.pillar[row].ko}
                      {selectedPeriod.pillar[row].hanja}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Explanation explanation={selectedPeriod} />
          </>
        )}
      </div>
    </main>
  );
}
