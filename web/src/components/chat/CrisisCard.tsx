// 07-B 직접 위기 표현 · 상담 연결 (Figma)
// 위험한 말을 하면 캐릭터 답장 아래에 뜸. 누르면 바로 전화 연결
// victim(폭력 피해)은 피그마에 없어 self 카드 모양에 문구·번호만 바꿈 (임시)
const CARDS = {
  self: {
    title: "혼자 버티지 않아도 돼요",
    sub: "24시간 전화 상담 가능",
    lines: [
      { label: "자살예방상담전화 109", tel: "109" },
      { label: "정신건강위기상담전화 1577-0199", tel: "15770199" },
      { label: "보건복지상담센터 129", tel: "129" },
    ],
    foot: "지금 위험하다면 112또는 119",
  },
  victim: {
    title: "도움을 요청해도 괜찮아요",
    sub: "24시간 신고·상담 가능",
    lines: [
      { label: "경찰 112", tel: "112" },
      { label: "여성긴급전화 1366", tel: "1366" },
      { label: "청소년상담 1388", tel: "1388" },
    ],
    foot: "전화가 어려우면 112에 문자로도 신고할 수 있어요",
  },
};

export default function CrisisCard({ kind }: { kind: keyof typeof CARDS }) {
  const c = CARDS[kind];
  return (
    <section className="mt-4 rounded-[12px] bg-[#feeaeb] px-4 py-3" aria-labelledby="crisis-title">
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            d="M17.3667 3.84167C16.941 3.41584 16.4357 3.07804 15.8795 2.84757C15.3232 2.6171 14.7271 2.49848 14.125 2.49848C13.5229 2.49848 12.9268 2.6171 12.3705 2.84757C11.8143 3.07804 11.309 3.41584 10.8833 3.84167L10 4.725L9.11667 3.84167C8.25692 2.98192 7.09086 2.49892 5.875 2.49892C4.65914 2.49892 3.49308 2.98192 2.63333 3.84167C1.77359 4.70141 1.29059 5.86747 1.29059 7.08333C1.29059 8.29919 1.77359 9.46526 2.63333 10.325L3.51667 11.2083L10 17.6917L16.4833 11.2083L17.3667 10.325C17.7925 9.89937 18.1303 9.39401 18.3608 8.8378C18.5912 8.28158 18.7099 7.68541 18.7099 7.08333C18.7099 6.48126 18.5912 5.88509 18.3608 5.32887C18.1303 4.77265 17.7925 4.2673 17.3667 3.84167Z"
            stroke="#DC2F3A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3.08333 10H6.66667L8.33333 7.5L10.8333 12.5L12.5 10H16.9167"
            stroke="#DC2F3A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h2 id="crisis-title" className="text-[18px] leading-[1.4] font-bold tracking-[-0.01em]">
          {c.title}
        </h2>
      </div>
      <p className="mt-1 pl-7 text-[13px] leading-[1.4] text-[#555d5b]">{c.sub}</p>
      <ul className="mt-2 space-y-2">
        {c.lines.map((l) => (
          <li key={l.tel}>
            <a href={`tel:${l.tel}`} className="flex h-11 items-center justify-between rounded-[12px] bg-white px-3 active:bg-white/70">
              <span className="text-[16px] leading-[1.5]">{l.label}</span>
              <span className="flex items-center gap-1 text-[14px] font-medium text-[#2357aa]">
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M4.41333 7.19333C5.37604 9.08574 6.91426 10.624 8.80667 11.5867L10.2733 10.12C10.4533 9.94 10.72 9.88 10.9533 9.96C11.7 10.2067 12.5067 10.34 13.3333 10.34C13.7 10.34 14 10.64 14 11.0067V13.3333C14 13.7 13.7 14 13.3333 14C7.07333 14 2 8.92667 2 2.66667C2 2.3 2.3 2 2.66667 2H5C5.36667 2 5.66667 2.3 5.66667 2.66667C5.66667 3.5 5.8 4.3 6.04667 5.04667C6.12 5.28 6.06667 5.54 5.88 5.72667L4.41333 7.19333Z"
                    fill="#2357AA"
                  />
                </svg>
                전화
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 px-3 py-[3px] text-[13px] leading-[1.4] text-[#555d5b]">{c.foot}</p>
    </section>
  );
}
