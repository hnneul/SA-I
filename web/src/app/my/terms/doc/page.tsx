"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import Header from "@/components/Header";
import { LegalBody, Oss, type LegalType } from "@/components/legal/LegalDocView";
import { LEGAL } from "@/content/legal";

// 약관 문서 보기 (?type=service | privacy | collect | marketing | oss) · Figma 15-F1~F5
function Doc({ header, title, sub, children }: { header: string; title: string; sub: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={header} />
      <article className="space-y-6 px-6 pt-3 pb-8">
        <div className="space-y-1 px-2">
          <h1 className="text-[22px] leading-[1.35] font-bold">{title}</h1>
          <p className="text-sm leading-[1.5] text-ink-muted">{sub}</p>
        </div>
        {children}
      </article>
    </main>
  );
}

function TermsDoc() {
  const type = useSearchParams().get("type") ?? "privacy";
  if (type === "oss") {
    return (
      <Doc header="오픈소스 라이선스" title="오픈소스 라이선스" sub="SA:I는 아래 오픈소스 소프트웨어와 글꼴을 사용해요. 각 라이선스에 따라 저작권 표시와 라이선스 전문을 밝혀요.">
        <Oss />
      </Doc>
    );
  }
  const key: LegalType = type in LEGAL ? (type as LegalType) : "privacy";
  const doc = LEGAL[key];
  return (
    <Doc header={doc.title.replace(" (선택)", "")} title={doc.title} sub={`시행일 ${doc.effective}`}>
      <LegalBody type={key} />
    </Doc>
  );
}

export default function TermsDocPage() {
  return (
    <Suspense>
      <TermsDoc />
    </Suspense>
  );
}
