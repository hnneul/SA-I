"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Header from "@/components/Header";

// 약관 문서 - 디자인 예시 문구 (법무 검토 전)
const PRIVACY = [
  {
    t: "1. 모으는 정보",
    d: "이메일, 닉네임, 생년월일, 태어난 시간, 성별, 양력·음력 구분을 모아요. 대화 내용은 답변을 만들고 기록을 보여 주는 데만 써요.",
  },
  { t: "2. 쓰는 곳", d: "사주 계산, 캐릭터 만들기, 오늘의 운세와 대화 답변에 써요. 광고에는 쓰지 않아요." },
  { t: "3. 보관 기간", d: "탈퇴하면 바로 지워요. 법에 따라 보관해야 하는 정보는 정해진 기간만 따로 보관해요." },
  { t: "4. 다른 곳에 맡기는 일", d: "사주 계산은 외부 만세력 서비스에, 대화 답변은 AI 서비스에 맡겨요. 맡기는 곳 목록 [미정]." },
  { t: "5. 내 권리", d: "언제든 내 정보를 보고, 고치고, 지울 수 있어요. 마이 › 내 사주 정보와 계정에서 바로 할 수 있어요." },
  { t: "6. 문의", d: "개인정보 보호 책임자 [미정] · 이메일 [미정]" },
];

const TITLE: Record<string, string> = {
  service: "서비스 이용약관",
  privacy: "개인정보 처리방침",
  oss: "오픈소스 라이선스",
};

function TermsDoc() {
  const type = useSearchParams().get("type") ?? "privacy";
  const title = TITLE[type] ?? TITLE.privacy;

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={title} />
      <article className="px-5 pt-2 pb-10">
        <h1 className="text-[20px] font-bold">{title}</h1>
        <p className="mt-1 text-[11px] text-ink-muted">시행일 2026년 10월 2일 · [미정 — 법무 검토 전 예시 문구]</p>
        {type === "privacy" ? (
          <div className="mt-6 space-y-5">
            {PRIVACY.map((p) => (
              <section key={p.t}>
                <h2 className="text-sm font-bold">{p.t}</h2>
                <p className="mt-1 text-[13px] leading-6 text-ink-sub">{p.d}</p>
              </section>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-[13px] leading-6 text-ink-sub">내용을 준비하고 있어요. [미정]</p>
        )}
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
