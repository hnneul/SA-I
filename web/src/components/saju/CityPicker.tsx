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
    <div className="fixed inset-0 z-30 mx-auto flex max-w-app flex-col bg-white">
      <Header back onBack={onBack} title={headerTitle} />
      <div className="flex min-h-0 flex-1 flex-col px-6 pt-2">
        <h2 className="px-2 text-[22px] leading-[1.35] font-bold">태어난 도시를 알려 주세요</h2>

        <label className={`mt-6 flex h-14 shrink-0 items-center gap-2 rounded-[20px] pl-3 ${q ? "border-[1.5px] border-primary pr-1" : "border border-line pr-3"}`}>
          <SearchIcon className="h-5 w-5 shrink-0 text-ink-sub" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="태어난 도시 이름을 검색해요"
            aria-label="태어난 도시 검색"
            className="min-w-0 flex-1 text-base outline-none placeholder:text-ink-sub"
          />
          {q && (
            <button type="button" aria-label="검색어 지우기" onClick={() => setQ("")} className="flex h-11 w-11 items-center justify-center text-primary">
              <CloseIcon className="h-6 w-6" />
            </button>
          )}
        </label>

        {q ? (
          results.length ? (
            <ul className="mt-4 overflow-y-auto pb-6">
              {results.map((r) => (
                <li key={r}>
                  <button type="button" onClick={() => onDone(r)} className="h-12 w-full rounded-[12px] px-3 text-left text-base">
                    {r}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-24 text-center">
              <p className="text-lg leading-[1.4] font-bold">‘{q}’에 맞는 도시를 찾지 못했어요</p>
              <p className="mt-2 text-sm leading-[1.5] text-ink-sub">글자를 확인하거나, 검색어를 지우고 시·도에서 골라 보세요.</p>
            </div>
          )
        ) : (
          <div className="mt-4 flex min-h-0 flex-1">
            {/* 시·도 */}
            <ul className="w-[112px] shrink-0 overflow-y-auto border-r border-line pr-2 pb-[34px]" aria-label="시·도">
              {PROVINCES.map((p) => (
                <li key={p.short}>
                  <button
                    type="button"
                    aria-pressed={province === p.short}
                    onClick={() => setProvince(p.short)}
                    className={`h-12 w-full pr-2 pl-3 text-left ${province === p.short ? "rounded-[20px] bg-primary text-base font-bold text-white" : "rounded-[12px] text-sm font-medium text-ink-sub"}`}
                  >
                    {p.short}
                  </button>
                </li>
              ))}
            </ul>
            {/* 시·군 */}
            <ul className="min-w-0 flex-1 overflow-y-auto pb-[34px] pl-2" aria-label={`${current.name} 시·군`}>
              {(current.cities.length ? current.cities : [current.name]).map((c) => {
                const full = current.cities.length ? `${current.name} ${c}` : c;
                const on = full === initial;
                return (
                  <li key={c}>
                    <button
                      type="button"
                      onClick={() => onDone(full)}
                      className={`h-12 w-full truncate rounded-[12px] px-3 text-left text-base ${on ? "bg-ink font-bold text-white" : "text-ink"}`}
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
