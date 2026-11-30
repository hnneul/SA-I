import CharacterImage from "@/components/CharacterImage";
import { longDate } from "@/lib/records";
import type { AppState, ChatMessage } from "@/lib/store";

type Props = {
  messages: ChatMessage[];
  character: AppState["character"];
  name: string;
  /** 날짜 구분선 색 (저장한 대화 보기는 민트) */
  dividerTone?: "gray" | "mint";
};

// 대화 말풍선 목록 - 날짜가 바뀌면 구분선을 넣음
export default function ChatMessages({ messages, character, name, dividerTone = "gray" }: Props) {
  return (
    <div className="space-y-2">
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const newDay = !prev || prev.date !== m.date;
        const prevSame = !newDay && prev?.from === m.from;
        return (
          <div key={i}>
            {newDay && (
              <div className="my-3 flex items-center gap-3 text-[12px] text-ink-sub">
                <span className={`h-px flex-1 ${dividerTone === "mint" ? "bg-primary/60" : "bg-line"}`} />
                {longDate(m.date)}
                <span className={`h-px flex-1 ${dividerTone === "mint" ? "bg-primary/60" : "bg-line"}`} />
              </div>
            )}
            {m.from === "me" ? (
              <div className="flex justify-end pt-2">
                <p className="max-w-[78%] rounded-2xl rounded-tr-md bg-mint-200/80 px-4 py-2.5 text-[15px] leading-[1.55]">{m.text}</p>
              </div>
            ) : (
              <div className={`flex gap-2 ${prevSame ? "" : "pt-3"}`}>
                <div className="w-8 shrink-0">
                  {!prevSame && character && <CharacterImage zodiac={character.zodiac} element={character.element} size={32} avatar className="h-8 w-8 rounded-full" />}
                </div>
                <div className="max-w-[78%]">
                  {!prevSame && <p className="mb-1 text-[12px] text-ink-sub">{name}</p>}
                  <p className="rounded-2xl rounded-tl-md border border-line/60 bg-white px-4 py-3 text-[15px] leading-[1.55]">{m.text}</p>
                </div>
              </div>
            )}
            {m.crisis && <CrisisCard />}
          </div>
        );
      })}
    </div>
  );
}

const HOTLINES = [
  ["자살예방상담전화 109", "109"],
  ["정신건강위기상담전화 1577-0199", "15770199"],
  ["보건복지상담센터 129", "129"],
];

// 07-B 직접 위기 표현 · 상담 연결: 위기 표현에 답한 말풍선 아래
function CrisisCard() {
  return (
    <section aria-label="상담 기관 연결" className="mt-3 rounded-2xl bg-error/10 p-3">
      <h3 className="px-1 text-[15px] font-bold">혼자 버티지 않아도 돼요</h3>
      <p className="px-1 text-[12px] text-ink-sub">24시간 전화 상담 가능</p>
      <ul className="mt-2 space-y-1.5">
        {HOTLINES.map(([label, tel]) => (
          <li key={tel}>
            <a href={`tel:${tel}`} className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 text-[14px]">
              {label}
              <span className="text-[13px] font-semibold text-primary">전화</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 px-1 text-[12px] text-ink-sub">지금 위험하다면 112 또는 119</p>
    </section>
  );
}
