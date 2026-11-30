"use client";

import { useState } from "react";
import WheelPicker from "@/components/WheelPicker";
import { ChevronDownIcon } from "@/components/icons";

type CalendarProps = {
  year: number;
  month: number; // 1~12
  day: number | null;
  /** 음력 윤달이면 제목에 "윤7월"처럼 보여줌 */
  leapMonth?: boolean;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDay: (day: number) => void;
};

const WEEK = ["월", "화", "수", "목", "금", "토", "일"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1930 + 1 }, (_, i) => 1930 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

// 월요일 시작 달력
// 가운데 "2003년 7월 ⌄"를 누르면 달력 자리에 연도·월 휠이 열림 (다시 누르면 닫힘)
export default function Calendar({ year, month, day, leapMonth = false, onChangeMonth, onSelectDay }: CalendarProps) {
  const [wheel, setWheel] = useState(false);

  const first = new Date(year, month - 1, 1).getDay(); // 0=일
  const offset = (first + 6) % 7; // 월요일 시작
  const days = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];

  return (
    <div>
      <button
        type="button"
        onClick={() => setWheel((w) => !w)}
        aria-expanded={wheel}
        aria-label={`${year}년 ${month}월, 연도와 월 바꾸기`}
        className="mx-auto flex items-center gap-1.5 py-1 text-[18px] font-bold"
      >
        {year}년 {leapMonth ? "윤" : ""}
        {month}월
        <ChevronDownIcon className={`h-5 w-5 transition-transform ${wheel ? "rotate-180" : ""}`} />
      </button>

      {wheel ? (
        // 연도·월 드래그 휠
        <div className="mt-4 rounded-[14px] border border-line p-3">
          <div className="flex gap-3">
            <WheelPicker label="연도" items={YEARS} value={year} onChange={(y) => onChangeMonth(y, month)} visible={5} itemHeight={36} />
            <WheelPicker
              label="월"
              items={MONTHS}
              value={month}
              onChange={(m) => onChangeMonth(year, m)}
              format={(m) => `${m}월`}
              visible={5}
              itemHeight={36}
            />
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-7 text-center">
          {WEEK.map((w) => (
            <span key={w} className={`py-1.5 text-[12px] ${w === "일" ? "text-error" : "text-ink-sub"}`}>
              {w}
            </span>
          ))}
          {cells.map((d, i) => {
            const sunday = i % 7 === 6;
            const on = d === day;
            return d ? (
              <button key={i} type="button" onClick={() => onSelectDay(d)} aria-pressed={on} className="flex h-11 items-center justify-center">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[14px] ${
                    on ? "bg-primary font-bold text-white" : sunday ? "text-error" : "text-ink"
                  }`}
                >
                  {d}
                </span>
              </button>
            ) : (
              <span key={i} />
            );
          })}
        </div>
      )}
    </div>
  );
}
