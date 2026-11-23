"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Header from "@/components/Header";
import { LegalBody, Oss, type LegalType } from "@/components/legal/LegalDocView";
import { LEGAL } from "@/content/legal";

// 약관 문서 보기 (?type=service | privacy | collect | marketing | oss)
function TermsDoc() {
  const type = useSearchParams().get("type") ?? "privacy";
  if (type === "oss") {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="오픈소스 라이선스" />
        <article className="px-5 pt-2 pb-10">
          <h1 className="text-[20px] font-bold">오픈소스 라이선스</h1>
          <Oss />
        </article>
      </main>
    );
  }
  const key: LegalType = type in LEGAL ? (type as LegalType) : "privacy";
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={LEGAL[key].title} />
      <article className="px-5 pt-2 pb-10">
        <h1 className="text-[20px] font-bold">{LEGAL[key].title}</h1>
        <LegalBody type={key} />
      </article>
    </main>
  );
}

export default function TermsDocPage() {
  return (
    <Suspense>
      <TermsDoc />
    </Suspense>
  );
}
