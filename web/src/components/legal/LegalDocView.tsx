import { LEGAL, LICENSE_TEXT, OSS, type LegalBlock } from "@/content/legal";

// 약관 문서 본문 (마이 › 약관 화면과 회원가입 동의 "보기" 시트가 같이 씀) · Figma 15-F1~F5
// 조항 사이 24 · 조항 제목 16 bold · 본문 14 · 문단 사이 한 줄

function Section({ h, children }: { h: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 px-2">
      <h2 className="text-base leading-[1.4] font-bold">{h}</h2>
      <div className="space-y-[1.5em] text-sm leading-[1.5] break-words text-ink-sub">{children}</div>
    </section>
  );
}

function Block({ b }: { b: LegalBlock }) {
  if ("p" in b) return <p>{b.p}</p>;
  return (
    <ul>
      {b.list.map((l) => (
        <li key={l}>· {l}</li>
      ))}
    </ul>
  );
}

export function Oss() {
  const licenses = [...new Set(OSS.map((o) => o.license))];
  return (
    <>
      {OSS.map((o) => (
        <Section key={o.name} h={o.name}>
          <p>
            {o.version} · {o.license}
            <br />
            {o.copyright}
            <br />
            {o.url}
          </p>
        </Section>
      ))}
      {licenses.map((l) => (
        <Section key={l} h={l}>
          {LICENSE_TEXT[l].split("\n\n").map((t) => (
            <p key={t}>{t}</p>
          ))}
        </Section>
      ))}
    </>
  );
}

export type LegalType = keyof typeof LEGAL;

/** 제목 아래 본문 (머리말 · 조항) — 시행일은 제목 블록에서 */
export function LegalBody({ type }: { type: LegalType }) {
  const doc = LEGAL[type];
  return (
    <>
      {doc.intro && <p className="px-2 text-sm leading-[1.5] text-ink-sub">{doc.intro}</p>}
      {doc.sections.map((s) => (
        <Section key={s.h} h={s.h}>
          {s.body.map((b, i) => (
            <Block key={i} b={b} />
          ))}
        </Section>
      ))}
    </>
  );
}
