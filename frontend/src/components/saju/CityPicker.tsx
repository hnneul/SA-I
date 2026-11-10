"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { PROVINCES, searchPlaces } from "@/lib/cities";

type CityPickerProps = {
  initial: string | null;
  /** 마이에서 바꿀 때는 위쪽 제목을 "태어난 곳 바꾸기"로 */
  headerTitle?: string;
  onBack: () => void;
  onDone: (place: string) => void;
};

// 태어난 도시 고르기 화면: 왼쪽 시·도, 오른쪽 시·군. 위에서 이름으로 검색도 됨
export default function CityPicker({ initial, headerTitle, onBack, onDone }: CityPickerProps) {
  const initProvince = PROVINCES.find((p) => initial?.startsWith(p.name)) ?? PROVINCES[0];
  const [province, setProvince] = useState(initProvince.short);
  const [q, setQ] = useState("");
  const current = PROVINCES.find((p) => p.short === province)!;
  const results = searchPlaces(q);

  return (
    <div className="fixed inset-0 z-30 mx-auto flex max-w-[393px] flex-col bg-white">
      <Header back onBack={onBack} title={headerTitle} />
      <div className="flex min-h-0 flex-1 flex-col px-5 pt-2">
        <h2 className="text-[20px] font-bold">태어난 도시를 알려주세요</h2>

        <label className={`mt-5 flex h-[52px] items-center gap-2 rounded-[10px] border px-3.5 ${q ? "border-primary" : "border-line"}`}>
          <SearchIcon className="h-5 w-5 shrink-0 text-ink-sub" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="태어난 도시 이름을 검색해요"
            aria-label="태어난 도시 검색"
            className="min-w-0 flex-1 text-[15px] outline-none placeholder:text-ink-muted"
          />
          {q && (
            <button type="button" aria-label="검색어 지우기" onClick={() => setQ("")} className="p-1 text-primary">
              <CloseIcon className="h-5 w-5" />
            </button>
          )}
        </label>

        {q ? (
          results.length ? (
            <ul className="mt-3 overflow-y-auto pb-6">
              {results.map((r) => (
                <li key={r}>
                  <button type="button" onClick={() => onDone(r)} className="w-full py-3 pl-2 text-left text-[15px]">
                    {r}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-24 text-center">
              <p className="text-[16px] font-bold">‘{q}’에 맞는 도시를 찾지 못했어요</p>
              <p className="mt-2 text-[13px] text-ink-sub">글자를 확인하거나, 검색어를 지우고 시·도에서 골라 보세요.</p>
            </div>
          )
        ) : (
          <div className="mt-4 flex min-h-0 flex-1">
            {/* 시·도 */}
            <ul className="w-[104px] shrink-0 overflow-y-auto border-r border-line/70 pr-2 pb-6" aria-label="시·도">
              {PROVINCES.map((p) => (
                <li key={p.short}>
                  <button
                    type="button"
                    aria-pressed={province === p.short}
                    onClick={() => setProvince(p.short)}
                    className={`my-0.5 h-11 w-full rounded-[10px] pl-3 text-left text-[14px] ${province === p.short ? "bg-primary font-bold text-white" : "text-ink-sub"}`}
                  >
                    {p.short}
                  </button>
                </li>
              ))}
            </ul>
            {/* 시·군 */}
            <ul className="min-w-0 flex-1 overflow-y-auto pb-6 pl-2" aria-label={`${current.name} 시·군`}>
              {(current.cities.length ? current.cities : [current.name]).map((c) => {
                const full = current.cities.length ? `${current.name} ${c}` : c;
                const on = full === initial;
                return (
                  <li key={c}>
                    <button
                      type="button"
                      onClick={() => onDone(full)}
                      className={`my-0.5 h-11 w-full rounded-[10px] pl-3 text-left text-[15px] ${on ? "bg-primary font-bold text-white" : "text-ink"}`}
                    >
                      {c}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
