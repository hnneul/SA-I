import type { MapChatContext } from "@/lib/sajuMap";
import CharacterImage from "@/components/CharacterImage";
import CrisisCard from "@/components/chat/CrisisCard";
import { CHOICES } from "@/lib/chatCrisis";
import { longDate } from "@/lib/records";
import type { AppState, ChatMessage } from "@/lib/store";

type Props = {
  messages: ChatMessage[];
  context?: MapChatContext;
  character: AppState["character"];
  name: string;
  /** 안전 확인 선택지를 누르면 그 문구를 보냄. 선택지는 마지막 말풍선에만 */
  onChoose?: (text: string) => void;
};

// 대화 말풍선 목록 (피그마 07 챗) - 날짜가 바뀌면 구분선, 같은 사람이 이어 말하면 4px · 바뀌면 16px
export default function ChatMessages({ messages, character, name, onChoose, context }: Props) {
  return (
    <div>
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const newDay = !prev || prev.date !== m.date;
        const prevSame = !newDay && prev?.from === m.from;
        const choices = i === messages.length - 1 && m.from === "bot" && m.crisis ? CHOICES[m.crisis] : undefined;
        return (
          <div key={i} className={prevSame ? "pt-1" : "pt-4"}>
            {newDay && (
              <div className="mb-2 flex items-center gap-3 py-2 text-[13px] font-medium text-[#6e7774]">
                <span className="h-px flex-1 bg-[#d8e2e0]" />
                {context && i === 0 ? "오늘" : longDate(m.date)}
                <span className="h-px flex-1 bg-[#d8e2e0]" />
              </div>
            )}
            {i === 0 && context && (
              <section className="mb-4 rounded-[20px] bg-[#e8fbf6] px-4 py-3">
                <p className="text-[12px] leading-[18px] font-bold text-[#0ba3a1]">사주표에서 이어서 물어봐요</p>
                <h2 className="mt-1 text-[14px] leading-[22px] font-bold">{context.title}</h2>
                <p className="mt-1 text-[13px] leading-5 text-[#555d5b]">{context.summary}</p>
              </section>
            )}
            {m.from === "me" ? (
              <div className="flex justify-end">
                <p
                  className={`max-w-[266px] rounded-[12px] ${prevSame ? "" : "rounded-tr-[4px]"} bg-[#cdf6ec] p-3 text-[14px] leading-[1.5] whitespace-pre-line text-pretty break-keep`}
                >
                  {m.text}
                </p>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="w-8 shrink-0">
                  {!prevSame && character && (
                    <CharacterImage zodiac={character.zodiac} element={character.element} size={32} avatar className="h-8 w-8 rounded-full" />
                  )}
                </div>
                <div className="max-w-[266px]">
                  {!prevSame && <p className="mb-1 text-[13px] font-medium text-[#6e7774]">{name}</p>}
                  <p
                    className={`rounded-[12px] ${prevSame ? "" : "rounded-tl-[4px]"} border border-[#d8e2e0] bg-white p-3 text-[14px] leading-[1.5] whitespace-pre-line text-pretty break-keep`}
                  >
                    {m.text}
                  </p>
                </div>
              </div>
            )}
            {m.crisis && <CrisisCard kind={m.crisis} />}
            {choices && onChoose && (
              <div className="mt-4 ml-auto flex w-full max-w-[314px] flex-col gap-2">
                {choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChoose(c)}
                    className="h-11 rounded-[12px] border border-[#cbd4d2] bg-white px-4 text-[14px] font-medium active:bg-gray-50"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
