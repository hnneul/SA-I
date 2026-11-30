// 비밀번호 조건 한 줄 (Figma 11.20 회원가입·비밀번호 변경): 입력 전 회색 ✓ · 맞으면 청록 ✓ · 틀리면 빨간 ✕
export default function PasswordChecks({ value, rules }: { value: string; rules: { mix: boolean; length: boolean } }) {
  const items = [
    { ok: rules.mix, label: "영문·숫자 포함" },
    { ok: rules.length, label: "8자 이상" },
  ];
  return (
    <ul className="mt-1.5 flex gap-3 px-1 text-[12px]">
      {items.map((it) => {
        const tone = !value ? "text-ink-muted" : it.ok ? "text-primary-dark" : "text-error";
        return (
          <li key={it.label} className={`flex items-center gap-1 ${tone}`}>
            <span aria-hidden>{!value || it.ok ? "✓" : "✕"}</span>
            {it.label}
            <span className="sr-only">{!value ? "" : it.ok ? " 충족" : " 미충족"}</span>
          </li>
        );
      })}
    </ul>
  );
}
