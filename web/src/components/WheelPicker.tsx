"use client";

import { useEffect, useRef } from "react";

type WheelPickerProps<T extends string | number> = {
  items: T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
  label?: string;
  itemHeight?: number;
  /** 화면에 보이는 줄 수 (홀수) */
  visible?: number;
  /** 위 이름표 가운데 정렬 (알림 시간) */
  labelCenter?: boolean;
};

// 위아래로 드래그해서 고르는 휠 (시·분, 연도·월)
export default function WheelPicker<T extends string | number>({
  items,
  value,
  onChange,
  format = (v) => String(v),
  label,
  itemHeight = 40,
  visible = 3,
  labelCenter = false,
}: WheelPickerProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pad = ((visible - 1) / 2) * itemHeight;

  // 처음 열릴 때 선택된 값으로 스크롤
  useEffect(() => {
    const i = items.indexOf(value);
    if (ref.current && i >= 0) ref.current.scrollTop = i * itemHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / itemHeight)));
      if (items[i] !== value) onChange(items[i]);
    }, 80);
  };

  return (
    <div className="flex-1">
      {label && <p className={`mb-2 text-sm font-medium text-ink-sub ${labelCenter ? "text-center" : ""}`}>{label}</p>}
      <div className="relative overflow-hidden rounded-[20px] border border-line" style={{ height: itemHeight * visible }}>
        {/* 가운데 선택 줄 */}
        <div className="pointer-events-none absolute inset-x-0 bg-[#f5f5f5]" style={{ top: pad, height: itemHeight }} />
        <div
          ref={ref}
          onScroll={onScroll}
          role="listbox"
          aria-label={label}
          className="relative h-full snap-y snap-mandatory overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ paddingTop: pad, paddingBottom: pad }}
        >
          {items.map((it, i) => {
            const d = Math.abs(i - items.indexOf(value));
            const on = d === 0;
            return (
              <button
                key={String(it)}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => {
                  ref.current?.scrollTo({ top: i * itemHeight, behavior: "smooth" });
                  onChange(it);
                }}
                className={`flex w-full snap-center items-center justify-center ${on ? "text-lg font-bold text-primary" : d === 1 ? "text-base text-ink-sub" : "text-sm text-ink-muted"}`}
                style={{ height: itemHeight }}
              >
                {format(it)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
