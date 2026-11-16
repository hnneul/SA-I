import { InfoIcon } from "./icons";

type PasswordRulesProps = {
  rules: { mix: boolean; length: boolean; different: boolean };
  /** 세 번째 조건 이름: "이전 비밀번호와 다르게" 또는 "현재 비밀번호와 다르게" */
  differentLabel: string;
};

// 새 비밀번호 조건 목록 (맞으면 ✓, 아니면 ○)
export default function PasswordRules({ rules, differentLabel }: PasswordRulesProps) {
  const items = [
    { ok: rules.mix, label: "영문과 숫자 포함" },
    { ok: rules.length, label: "8자 이상" },
    { ok: rules.different, label: differentLabel },
  ];
  return (
    <div className="mt-2 flex gap-2 rounded-[10px] border border-line px-3.5 py-3">
      <InfoIcon className="mt-px h-4 w-4 shrink-0 text-primary" />
      <ul className="space-y-0.5 text-[13px] text-ink">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <span aria-hidden className="w-3.5 text-center">
              {it.ok ? "✓" : "○"}
            </span>
            {it.label}
            <span className="sr-only">{it.ok ? " 충족" : " 미충족"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
