"use client";

import { Fragment } from "react";
import { LEGAL, LICENSE_TEXT, OSS, type LegalBlock } from "@/content/legal";

// 약관 문서 본문 (마이 › 약관 화면과 회원가입 동의 "보기" 시트가 같이 씀)
// [대괄호] 부분은 아직 정해지지 않은 값이라 노란색으로 표시

/** 문장 안 [미정 값]을 노란 형광펜으로 */
function Text({ s }: { s: string }) {
  const parts = s.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((t, i) =>
        t.startsWith("[") && t.endsWith("]") && !t.startsWith("[마이") ? (
          <mark key={i} className="rounded bg-[#fff2b3] px-0.5 text-ink">
            {t}
          </mark>
        ) : (
          <Fragment key={i}>{t}</Fragment>
        ),
      )}
    </>
  );
}

function Block({ b }: { b: LegalBlock }) {
  if ("p" in b)
    return (
      <p className="text-[13px] leading-6 text-ink-sub">
        <Text s={b.p} />
      </p>
    );
  if ("list" in b)
    return (
      <ul className="list-disc space-y-1 pl-5 text-[13px] leading-6 text-ink-sub">
        {b.list.map((l) => (
          <li key={l}>
            <Text s={l} />
          </li>
        ))}
      </ul>
    );
  return (
    <div className="overflow-x-auto rounded-[10px] border border-line">
      <table className="w-full min-w-[300px] text-left text-[12px] leading-5">
        <thead className="bg-black/[0.03]">
          <tr>
            {b.table.head.map((h) => (
              <th key={h} className="px-2.5 py-2 font-bold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.table.rows.map((r, i) => (
            <tr key={i} className="border-t border-line align-top">
              {r.map((c, j) => (
                <td key={j} className="px-2.5 py-2 text-ink-sub">
                  <Text s={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Oss() {
  const licenses = [...new Set(OSS.map((o) => o.license))];
  return (
    <>
      <p className="mt-4 text-[13px] leading-6 text-ink-sub">
        SA:I는 아래 오픈소스 소프트웨어와 글꼴을 사용해요. 각 라이선스에 따라 저작권 표시와 라이선스 전문을 밝혀요.
      </p>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {OSS.map((o) => (
          <li key={o.name} className="py-3">
            <p className="text-[14px] font-bold">{o.name}</p>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              {o.version} · {o.license}
            </p>
            <p className="mt-1 text-[12px] text-ink-sub">{o.copyright}</p>
            <p className="mt-0.5 text-[12px] break-all text-primary-dark">{o.url}</p>
          </li>
        ))}
      </ul>
      {licenses.map((l) => (
        <section key={l} className="mt-6">
          <h2 className="text-[14px] font-bold">{l}</h2>
          <pre className="mt-2 rounded-[10px] bg-black/[0.03] p-3 text-[11px] leading-5 whitespace-pre-wrap text-ink-sub">{LICENSE_TEXT[l]}</pre>
        </section>
      ))}
    </>
  );
}

export type LegalType = keyof typeof LEGAL;

/** 제목 아래 본문 (시행일 · 머리말 · 조항) */
export function LegalBody({ type }: { type: LegalType }) {
  const doc = LEGAL[type];
  return (
    <>
      <p className="mt-1 text-[11px] text-ink-muted">
        시행일 <Text s={doc.effective} />
      </p>
      {doc.intro && (
        <p className="mt-4 text-[13px] leading-6 text-ink-sub">
          <Text s={doc.intro} />
        </p>
      )}
      <div className="mt-6 space-y-6">
        {doc.sections.map((s) => (
          <section key={s.h} className="space-y-2">
            <h2 className="text-[14px] font-bold">{s.h}</h2>
            {s.body.map((b, i) => (
              <Block key={i} b={b} />
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
