// 홈의 날짜 물결 (어제 · 오늘 · 앞으로 5일)
// 와이어프레임 06 기준: 선 굵기 28px, 오늘 날짜가 물결 꼭대기 아래에 오도록 배치

// 날짜 숫자 위치 (전체 너비 대비 %) - 디자인에서 잰 값
const POSITIONS = [13, 32, 47.6, 58.4, 69.3, 79, 88.9];

export default function DateWave({ today = new Date() }: { today?: Date }) {
  const days = POSITIONS.map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i - 1);
    return d.getDate();
  });

  return (
    <div>
      <svg viewBox="0 0 361 60" className="block h-auto w-full" aria-hidden>
        <defs>
          <linearGradient id="date-wave" x1="0" x2="1">
            <stop offset="0" stopColor="#b9a0c0" />
            <stop offset="0.38" stopColor="#da997e" />
            <stop offset="0.55" stopColor="#ec955a" />
            <stop offset="1" stopColor="#f7c34d" />
          </linearGradient>
        </defs>
        <path
          d="M16 44 L61 44 C85 44 95 14 121 14 C147 14 165 44 196 44 L346 44"
          fill="none"
          stroke="url(#date-wave)"
          strokeWidth="28"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <ol className="relative mt-1.5 h-[52px]" aria-label="이번 주 날짜">
        {days.map((d, i) => {
          const isToday = i === 1;
          return (
            <li
              key={i}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${POSITIONS[i]}%` }}
              aria-current={isToday ? "date" : undefined}
            >
              {isToday ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ef8a4e]" />
                  <span className="mt-0.5 text-[30px] leading-none font-extrabold text-[#ef8a4e]">{d}</span>
                  <span className="mt-0.5 text-[11px] leading-none text-[#ef8a4e]">오늘</span>
                </>
              ) : (
                <>
                  <span className="mt-2 h-[3px] w-[3px] rounded-full bg-ink-muted/60" />
                  <span className="mt-1.5 text-[19px] leading-none font-bold text-[#a3a9a8]">{d}</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
