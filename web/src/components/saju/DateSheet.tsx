"use client";

import { lunarToSolar } from "manseryeok";
import { useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import { CloseIcon, QuestionIcon } from "@/components/icons";
import WheelPicker from "@/components/WheelPicker";
import type { CalendarType } from "@/lib/store";
import type { BirthDate } from "./DatePicker";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1900 + 1 }, (_, i) => 1900 + i); // F-01 최소 1900년
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

// 음력 날짜가 실제로 있는지 (윤달이 없는 달, 29일까지인 달은 라이브러리가 에러를 냄)
const lunarExists = (y: number, m: number, d: number, leap: boolean) => {
  try {
    lunarToSolar(y, m, d, leap);
    return true;
  } catch {
    return false;
  }
};

type DateSheetProps = {
  open: boolean;
  initial: BirthDate | null;
  onClose: () => void;
  onDone: (v: BirthDate) => void;
};

// 생년월일 휠 시트 (15-B1) - 마이 > 내 사주 정보에서 씀
export default function DateSheet({ open, initial, onClose, onDone }: DateSheetProps) {
  const [calendar, setCalendar] = useState<CalendarType>(initial?.calendar ?? "solar");
  const [year, setYear] = useState(initial?.year ?? 2000);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [day, setDay] = useState(initial?.day ?? 1);
  const [leap, setLeap] = useState(initial?.leapMonth ?? false);
  const [help, setHelp] = useState(false);
  const lunar = calendar === "lunar";

  const hasLeap = lunar && lunarExists(year, month, 1, true);
  const leapMonth = hasLeap && leap;
  const maxDay = lunar ? (lunarExists(year, month, 30, leapMonth) ? 30 : 29) : new Date(year, month, 0).getDate();
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);
  const d = Math.min(day, maxDay);

  return (
    <BottomSheet open={open} onClose={onClose}>
      <h2 className="pl-2 text-[22px] leading-[1.35] font-bold">생년월일을 알려 주세요</h2>

      <div className="mt-4 flex gap-2" role="radiogroup" aria-label="달력 기준">
        {(["solar", "lunar"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={calendar === c}
            onClick={() => setCalendar(c)}
            className={`h-11 flex-1 rounded-full ${calendar === c ? "bg-primary text-base font-bold text-white" : "border border-line text-sm font-medium text-ink-sub"}`}
          >
            {c === "solar" ? "양력" : "음력"}
          </button>
        ))}
      </div>

      <div className="relative mt-4">
        <div className="flex gap-3">
          <WheelPicker label="연도" items={YEARS} value={year} onChange={setYear} visible={5} itemHeight={44} />
          <WheelPicker label="월" items={MONTHS} value={month} onChange={setMonth} visible={5} itemHeight={44} />
          <WheelPicker key={maxDay} label="일" items={days} value={d} onChange={setDay} visible={5} itemHeight={44} />
        </div>

        {help && (
          <div role="dialog" aria-label="윤달이란?" className="absolute inset-x-0 bottom-0 rounded-2xl border border-line bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between">
              <p className="text-[15px] font-bold">윤달이란?</p>
              <button type="button" aria-label="닫기" onClick={() => setHelp(false)} className="-m-2 p-2 text-ink-muted">
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[13px] leading-[1.6] text-ink-sub">
              음력에서 같은 달이 두 번 있는 달이에요.
              <br />
              생일에 &lsquo;윤&rsquo; 표시가 있을 때만 선택해 주세요.
            </p>
          </div>
        )}
      </div>

      {/* 윤달 자리 (양력은 비워 둠) */}
      <div className="mt-4 flex h-[66px] flex-col justify-center">
        {lunar && (
          <>
            <div className="flex items-center">
              <Checkbox lg checked={leapMonth} disabled={!hasLeap} onChange={setLeap}>
                윤달이에요
              </Checkbox>
              <button type="button" aria-label="윤달 도움말" onClick={() => setHelp((v) => !v)} className="flex h-11 w-11 items-center pl-2">
                <QuestionIcon className="h-5 w-5 text-ink" />
              </button>
            </div>
            {!hasLeap && (
              <p className="text-[13px] font-medium text-ink-sub">
                {year}년 {month}월엔 윤달이 없어요
              </p>
            )}
          </>
        )}
      </div>

      <Button className="mt-4" onClick={() => onDone({ year, month, day: d, calendar, leapMonth })}>
        선택 완료
      </Button>
    </BottomSheet>
  );
}
