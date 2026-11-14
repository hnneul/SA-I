"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { InfoIcon } from "@/components/icons";
import WheelPicker from "@/components/WheelPicker";
import { getState, setState } from "@/lib/store";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const pad = (n: number) => String(n).padStart(2, "0");

// F-18 알림 시간 (15-E2)
export default function NotificationTimePage() {
  const router = useRouter();
  const { notifications } = getState();
  const [h0, m0] = notifications.fortuneTime.split(":").map(Number);
  const [pm, setPm] = useState(h0 >= 12);
  const [hour, setHour] = useState(h0 % 12 === 0 ? 12 : h0 % 12);
  const [minute, setMinute] = useState(m0 - (m0 % 5));

  const h24 = (hour % 12) + (pm ? 12 : 0);
  // 밤에는 조용히가 켜져 있으면 안내 (21:00 ~ 08:00 사이로 정하면 오전 8시에 보냄)
  const inQuiet = notifications.quietNight;

  const save = () => {
    setState((p) => ({ notifications: { ...p.notifications, fortuneTime: `${pad(h24)}:${pad(minute)}` } }));
    router.back();
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="알림 시간" />
      <div className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <h1 className="text-[20px] font-bold">몇 시에 알려 드릴까요?</h1>
        <p className="mt-1.5 text-[13px] text-ink-sub">매일 이 시간에 오늘의 운세를 보내 드려요.</p>

        <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="오전 오후">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={pm === v}
              onClick={() => setPm(v)}
              className={`h-11 rounded-full text-[14px] ${pm === v ? "bg-primary font-bold text-white" : "border border-line text-ink-sub"}`}
            >
              {v ? "오후" : "오전"}
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-3">
          <WheelPicker label="시" items={HOURS} value={hour} onChange={setHour} format={pad} itemHeight={44} />
          <WheelPicker label="분" items={MINUTES} value={minute} onChange={setMinute} format={pad} itemHeight={44} />
        </div>

        {inQuiet && (
          <div className="mt-5 flex gap-2 rounded-xl border border-line px-4 py-3">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-xs leading-5 text-ink-sub">
              <b className="text-ink">&apos;밤에는 조용히&apos;가 켜져 있어요</b>
              <br />
              오후 9시부터 오전 8시 사이로 정하면 오전 8시에 보내 드려요.
            </p>
          </div>
        )}

        <div className="mt-auto pt-8">
          <Button onClick={save}>저장하기</Button>
        </div>
      </div>
    </main>
  );
}
