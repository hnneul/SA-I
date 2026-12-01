import type { Crisis } from "@/lib/chatCrisis";

// 07-B 05 상담 연결 · 06 긴급 도움 카드 (Figma). 캐릭터 답장 아래에 뜨고, 누르면 바로 전화 연결
// victim(폭력 피해)은 피그마에 없어 06 모양에 번호만 바꿈. 112 신고, 1366은 24시간·성별 무관 상담 (2026-12 확인)
// ponytail: 109 안내 주소는 보건복지부 129 사이트 아래 경로, 바뀌면 여기만 고침
const CARDS = {
  counsel: { title: "자살예방상담전화", main: { label: "109로 전화하기", href: "tel:109" }, sub: { label: "상담 서비스 자세히 보기", href: "https://www.129.go.kr/109/" } },
  emergency: { title: "지금 긴급 도움 요청하기", main: { label: "119 구급·구조", href: "tel:119" }, sub: { label: "112 경찰", href: "tel:112" } },
  victim: { title: "폭력 피해 신고·상담", main: { label: "112 경찰", href: "tel:112" }, sub: { label: "1366 폭력 피해 상담", href: "tel:1366" } },
};

export default function CrisisCard({ kind }: { kind: Crisis }) {
  const key = kind === "self" ? "counsel" : kind;
  if (key !== "counsel" && key !== "emergency" && key !== "victim") return null;
  const c = CARDS[key];
  const link = key === "counsel";
  return (
    <div className="mt-2 pl-10">
      <section className={`w-full max-w-[314px] rounded-[12px] border border-[#d8e2e0] bg-white px-4 pt-4 ${link ? "" : "pb-4"}`} aria-label={c.title}>
        <h2 className="text-[16px] font-bold">{c.title}</h2>
        <a href={c.main.href} className="mt-3 flex h-11 items-center justify-center rounded-[12px] bg-primary text-[14px] font-medium text-white active:bg-primary-dark">
          {c.main.label}
        </a>
        {link ? (
          <a href={c.sub.href} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center text-[14px] font-medium text-[#555d5b]">
            {c.sub.label}
          </a>
        ) : (
          <a href={c.sub.href} className="mt-2 flex h-11 items-center justify-center rounded-[12px] border border-[#cbd4d2] bg-white text-[14px] font-medium active:bg-gray-50">
            {c.sub.label}
          </a>
        )}
      </section>
      {key === "emergency" && <p className="mt-2 text-[13px] leading-[1.4] whitespace-pre-line text-[#555d5b]">{"나는 AI라서 직접 구조를 요청하거나\n네 상태를 확인해 줄 수는 없어."}</p>}
    </div>
  );
}
