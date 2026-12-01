"use client";

import type { Gender, SajuExperience } from "@/lib/store";

type Option<T> = { value: T; label: string };

const GENDERS: Option<Gender>[] = [
  { value: "female", label: "여성" },
  { value: "male", label: "남성" },
];

const EXPERIENCES: Option<SajuExperience>[] = [
  { value: "new", label: "처음이에요" },
  { value: "familiar", label: "익숙해요" },
];

// 두 개 중 하나 고르는 둥근 버튼 (선택하면 민트)
function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-11 rounded-full ${value === o.value ? "bg-primary text-base font-bold text-white" : "border border-line bg-white text-sm font-medium text-ink-sub"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function GenderChips({ value, onChange }: { value: Gender | null; onChange: (g: Gender) => void }) {
  return <Choice label="성별" options={GENDERS} value={value} onChange={onChange} />;
}

export function ExperienceChips({ value, onChange }: { value: SajuExperience | null; onChange: (v: SajuExperience) => void }) {
  return <Choice label="사주 경험" options={EXPERIENCES} value={value} onChange={onChange} />;
}
