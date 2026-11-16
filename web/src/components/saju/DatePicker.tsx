"use client";

import { useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Header from "@/components/Header";
import { CalendarIcon } from "@/components/icons";
import { formatBirthDate } from "@/lib/format";
import type { CalendarType, SajuInfo } from "@/lib/store";
import Calendar from "./Calendar";

export type BirthDate = Pick<SajuInfo, "year" | "month" | "day" | "calendar" | "leapMonth">;

type DatePickerProps = {
  initial: BirthDate | null;
  /** 마이에서 바꿀 때는 위쪽 제목을 "생년월일 바꾸기"로 */
  headerTitle?: string;
  onBack: () => void;
  onDone: (v: BirthDate) => void;
};

// 생년월일 선택 화면 (달력) - 사주 입력, 마이 > 내 사주 정보에서 같이 씀
export default function DatePicker({ initial, headerTitle, onBack, onDone }: DatePickerProps) {
  const [calendar, setCalendar] = useState<CalendarType>(initial?.calendar ?? "solar");
  const [year, setYear] = useState(initial?.year ?? 2000);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [day, setDay] = useState<number | null>(initial?.day ?? null);
  const [leapMonth, setLeapMonth] = useState(initial?.leapMonth ?? false);
  const lunar = calendar === "lunar";

  const value: BirthDate | null = day ? { year, month, day, calendar, leapMonth: lunar && leapMonth } : null;

  return (
    <div className="fixed inset-0 z-30 mx-auto flex max-w-[393px] flex-col overflow-y-auto bg-white">
      <Header back onBack={onBack} title={headerTitle} />
      <div className="flex flex-1 flex-col px-5 pt-2 pb-8">
        <h2 className="text-[20px] font-bold">생년월일을 알려주세요</h2>
        <p className="mt-2 text-[13px] text-ink-sub">달력 기준을 먼저 고른 뒤 날짜를 선택해 주세요.</p>

        {/* 양력 / 음력 */}
        <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="달력 기준">
          {(["solar", "lunar"] as const).map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={calendar === c}
              onClick={() => {
                setCalendar(c);
                if (c === "solar") setLeapMonth(false);
              }}
              className={`h-11 rounded-full text-[14px] ${calendar === c ? "bg-primary font-bold text-white" : "border border-line text-ink-sub"}`}
            >
              {c === "solar" ? "양력" : "음력"}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <Calendar
            year={year}
            month={month}
            day={day}
            leapMonth={lunar && leapMonth}
            onChangeMonth={(y, m) => {
              setYear(y);
              setMonth(m);
              const max = new Date(y, m, 0).getDate();
              if (day && day > max) setDay(max);
            }}
            onSelectDay={setDay}
          />
        </div>

        {/* 윤달은 음력일 때만 */}
        {lunar && (
          <div className="mt-5">
            <Checkbox checked={leapMonth} onChange={setLeapMonth} className="[&>span:last-child]:text-[15px] [&>span:last-child]:text-ink">
              윤달이에요
            </Checkbox>
            <p className="mt-2 pl-7 text-[12px] leading-[1.6] text-ink-sub">
              음력 달력에서 계절을 맞추기 위해 특정 해에
              <br />
              같은 달이 두 번 반복되는 달을 말해요.
            </p>
          </div>
        )}

        <div className="mt-5 flex items-start gap-2 rounded-[12px] border border-line px-4 py-3.5">
          <CalendarIcon className="mt-0.5 h-4 w-4 text-primary" />
          <div>
            <p className="text-[12px] text-ink-sub">선택 정보</p>
            <p className="mt-1 text-[15px] font-bold">{value ? formatBirthDate(value) : "날짜를 눌러 주세요"}</p>
          </div>
        </div>

        <div className="mt-auto pt-6">
          <Button disabled={!value} onClick={() => value && onDone(value)}>
            선택 완료
          </Button>
        </div>
      </div>
    </div>
  );
}
