// 단계 막대 (Figma nextbar): 지금 단계까지 청록, 남은 단계는 연한 회색
export default function StepBar({ step, total = 2 }: { step: number; total?: number }) {
  return (
    <div
      className="flex gap-2 px-5 pt-1"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={step}
      aria-label={`${total}단계 중 ${step}단계`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-[5px] flex-1 rounded-full ${i < step ? "bg-primary" : "bg-[#eef1f0]"}`} />
      ))}
    </div>
  );
}
