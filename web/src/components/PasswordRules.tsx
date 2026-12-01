import { CheckIcon } from "./icons";

type PasswordRulesProps = {
  value: string;
  items: { ok: boolean; label: string }[];
};

// 비밀번호 조건 한 줄 (Figma 15-C1b·15-C2b): 입력 전 회색 · 맞으면 ✓ + 진한 글자 · 틀리면 빨간 글자
export default function PasswordRules({ value, items }: PasswordRulesProps) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-2 px-2 text-[13px] leading-[1.4] font-medium">
      {items.map((it) => (
        <li key={it.label} className={`flex items-center gap-1 ${!value ? "text-ink-sub" : it.ok ? "text-ink" : "text-error"}`}>
          {value && it.ok && <CheckIcon className="h-3 w-3" strokeWidth={2.5} />}
          {it.label}
          <span className="sr-only">{!value ? "" : it.ok ? " 충족" : " 미충족"}</span>
        </li>
      ))}
    </ul>
  );
}
