"use client";

import { useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import WheelPicker from "@/components/WheelPicker";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const pad = (n: number) => String(n).padStart(2, "0");

type TimeSheetProps = {
  open: boolean;
  value: string | null; // "14:30"
  onClose: () => void;
  onApply: (time: string) => void;
};

// 태어난 시간 24시간 시트 (시·분 휠)
export default function TimeSheet({ open, value, onClose, onApply }: TimeSheetProps) {
  const [h0, m0] = (value ?? "12:00").split(":").map(Number);
  const [hour, setHour] = useState(h0);
  const [minute, setMinute] = useState(m0);

  return (
    <BottomSheet open={open} onClose={onClose}>
      <h2 className="text-[20px] font-bold">태어난 시간을 알려주세요</h2>
      <p className="mt-2 text-[13px] text-ink-sub">24시간제로 1분 단위까지 골라 주세요.</p>
      <div className="mt-5 flex gap-4">
        <WheelPicker label="시" items={HOURS} value={hour} onChange={setHour} format={pad} visible={5} itemHeight={44} />
        <WheelPicker label="분" items={MINUTES} value={minute} onChange={setMinute} format={pad} visible={5} itemHeight={44} />
      </div>
      <Button className="mt-4" onClick={() => onApply(`${pad(hour)}:${pad(minute)}`)}>
        적용
      </Button>
    </BottomSheet>
  );
}
