"use client";

import { useState, type ReactNode } from "react";
import Checkbox from "@/components/Checkbox";
import { CalendarIcon, PinIcon } from "@/components/icons";
import { formatBirthDate } from "@/lib/format";
import CityPicker from "./CityPicker";
import DatePicker, { type BirthDate } from "./DatePicker";
import DateSheet from "./DateSheet";
import TimeSheet from "./TimeSheet";

export type BirthFieldsValue = {
  date: BirthDate | null;
  /** "14:30" 형식, 아직 안 골랐으면 null */
  time: string | null;
  unknownTime: boolean;
  /** "경기도 수원시" */
  place: string | null;
};

type Field = "date" | "time" | "place";

type BirthFieldsProps = {
  value: BirthFieldsValue;
  onChange: (v: BirthFieldsValue) => void;
  /** 보여줄 칸과 순서 (사주 입력 화면마다 순서가 조금 다름) */
  fields?: Field[];
  /** 처음 열 때 태어난 시간 시트를 바로 엶 (사주 맵의 "태어난 시간 입력하기") */
  openTimeOnStart?: boolean;
  /** 시간 모름을 체크하면 칸 아래에 안내 문구 */
  unknownTimeHint?: string;
  /** 마이 > 내 사주 정보: 생년월일은 휠 시트, 도시 화면 제목은 "태어난 곳 바꾸기", 태어난 곳 안내 문구 없음 */
  my?: boolean;
  /** 칸 사이에 끼워 넣을 내용 (예: 태어난 시간 다음에 성별) */
  after?: Partial<Record<Field, ReactNode>>;
};

export const fieldLabel = "mb-2 block px-2 text-sm font-medium text-ink-sub";
const box = "flex h-14 w-full items-center gap-2 rounded-[20px] px-3 text-left text-base";
const filled = (on: boolean) => (on ? "border-[1.5px] border-primary" : "border border-line");

// 생년월일 · 태어난 시간 · 태어난 곳 입력 칸
export default function BirthFields({
  value,
  onChange,
  fields = ["date", "time", "place"],
  openTimeOnStart = false,
  unknownTimeHint,
  my = false,
  after,
}: BirthFieldsProps) {
  const [datePicker, setDatePicker] = useState(false);
  const [cityPicker, setCityPicker] = useState(false);
  const [timeSheet, setTimeSheet] = useState(openTimeOnStart);
  const { date, time, unknownTime, place } = value;

  const render: Record<Field, ReactNode> = {
    date: (
      <div key="date">
        <span className={fieldLabel}>생년월일</span>
        <button
          type="button"
          onClick={() => setDatePicker(true)}
          aria-label={date ? `생년월일 ${formatBirthDate(date)}, 달력 열기` : "생년월일 선택, 달력 열기"}
          className={`${box} ${filled(!!date)} ${date ? "text-ink" : "text-ink-muted"}`}
        >
          <span className="flex-1">{date ? formatBirthDate(date) : "YYYY / MM / DD"}</span>
          <CalendarIcon className="h-5 w-5 text-primary" />
        </button>
      </div>
    ),
    time: (
      <div key="time">
        <span className={fieldLabel}>태어난 시간</span>
        <div className={`${box} ${filled(!!time || unknownTime)}`}>
          <button
            type="button"
            disabled={unknownTime}
            onClick={() => setTimeSheet(true)}
            aria-label={time ? `태어난 시간 ${time}, 바꾸기` : "태어난 시간 선택"}
            className={`h-full flex-1 text-left ${unknownTime || time ? "text-ink" : "text-ink-muted"}`}
          >
            {unknownTime ? "시간 모름" : (time ?? "시간 선택")}
          </button>
          <Checkbox lg checked={unknownTime} onChange={(c) => onChange({ ...value, unknownTime: c })}>
            시간 모름
          </Checkbox>
        </div>
        {unknownTime && unknownTimeHint && <p className="mt-2 px-2 text-[13px] font-medium text-ink-sub">{unknownTimeHint}</p>}
      </div>
    ),
    place: (
      <div key="place">
        <span className={fieldLabel}>태어난 곳</span>
        <button
          type="button"
          onClick={() => setCityPicker(true)}
          aria-label={place ? `태어난 곳 ${place}, 바꾸기` : "태어난 도시 선택"}
          className={`${box} ${filled(!!place)} ${place ? "text-ink" : "text-ink-muted"}`}
        >
          <span className="flex-1">{place ?? "태어난 도시를 선택해 주세요"}</span>
          <PinIcon className="h-5 w-5 text-primary" />
        </button>
        {!my && <p className="mt-2 px-2 text-[13px] font-medium text-ink-sub">태어난 시간을 지역에 맞춰 계산하는 데 써요</p>}
      </div>
    ),
  };

  return (
    <>
      <div className="space-y-6">
        {fields.map((f) => (
          <div key={f} className="space-y-6">
            {render[f]}
            {after?.[f]}
          </div>
        ))}
      </div>

      {my ? (
        <DateSheet
          key={`date-${datePicker}`}
          open={datePicker}
          initial={date}
          onClose={() => setDatePicker(false)}
          onDone={(d) => {
            onChange({ ...value, date: d });
            setDatePicker(false);
          }}
        />
      ) : (
        datePicker && (
          <DatePicker
            initial={date}
            onBack={() => setDatePicker(false)}
            onDone={(d) => {
              onChange({ ...value, date: d });
              setDatePicker(false);
            }}
          />
        )
      )}

      {cityPicker && (
        <CityPicker
          initial={place}
          headerTitle={my ? "태어난 곳 바꾸기" : undefined}
          onBack={() => setCityPicker(false)}
          onDone={(p) => {
            onChange({ ...value, place: p });
            setCityPicker(false);
          }}
        />
      )}

      <TimeSheet
        key={`time-${timeSheet}`}
        open={timeSheet}
        value={time}
        onClose={() => setTimeSheet(false)}
        onApply={(t) => {
          onChange({ ...value, time: t, unknownTime: false });
          setTimeSheet(false);
        }}
      />
    </>
  );
}
