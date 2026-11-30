import CharacterImage from "@/components/CharacterImage";
import CrisisCard from "@/components/chat/CrisisCard";
import { longDate } from "@/lib/records";
import type { AppState, ChatMessage } from "@/lib/store";

type Props = {
  messages: ChatMessage[];
  character: AppState["character"];
  name: string;
};

// 대화 말풍선 목록 - 날짜가 바뀌면 구분선을 넣음
export default function ChatMessages({ messages, character, name }: Props) {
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
                <span className="h-px flex-1 bg-line" />
                {longDate(m.date)}
                <span className="h-px flex-1 bg-line" />
              </div>
            )}
            {m.from === "me" ? (
              <div className="flex justify-end pt-2">
                <p className="max-w-[78%] rounded-2xl rounded-tr-md bg-mint-200/80 px-4 py-2.5 text-[15px] leading-[1.55] text-pretty">{m.text}</p>
              </div>
            ) : (
              <div className={`flex gap-2 ${prevSame ? "" : "pt-3"}`}>
                <div className="w-8 shrink-0">
                  {!prevSame && character && (
                    <CharacterImage zodiac={character.zodiac} element={character.element} size={32} avatar className="h-8 w-8 rounded-full" />
                  )}
                </div>
                <div className="max-w-[78%]">
                  {!prevSame && <p className="mb-1 text-[12px] text-ink-sub">{name}</p>}
                  <p className="rounded-2xl rounded-tl-md border border-line/60 bg-white px-4 py-3 text-[15px] leading-[1.55] whitespace-pre-line text-pretty">{m.text}</p>
                </div>
              </div>
            )}
            {m.crisis && <CrisisCard kind={m.crisis} />}
          </div>
        );
      })}
    </div>
  );
}
