"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Header from "@/components/Header";
import { callName } from "@/lib/format";
import { getState, resetState } from "@/lib/store";

const REASONS = ["자주 안 써요", "결과가 달라요", "기타"];

// F-18 회원 탈퇴 (15-D)
export default function WithdrawPage() {
  const router = useRouter();
  const name = callName(getState().character?.name ?? "몽이");
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [agree, setAgree] = useState(false);

  const onWithdraw = () => {
    // 실제로는 탈퇴 API 호출 (reason, detail 전송)
    sessionStorage.setItem("sai-withdrawn-name", name);
    const character = getState().character;
    if (character) sessionStorage.setItem("sai-withdrawn-character", JSON.stringify({ zodiac: character.zodiac, element: character.element }));
    resetState();
    router.replace("/my/withdraw/done");
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="회원 탈퇴" />
      <div className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <h1 className="text-[20px] leading-[1.4] font-bold">
          탈퇴하기 전에
          <br />꼭 확인해 주세요
        </h1>
        <ul className="mt-5 list-disc space-y-1.5 rounded-xl border border-line py-4 pr-4 pl-8 text-xs leading-5 text-ink-sub">
          <li>내 사주 정보와 캐릭터 {name}, 대화 기록, 은하계에 모은 별이 모두 지워져요.</li>
          <li>지운 정보는 다시 되돌릴 수 없어요.</li>
          <li>같은 이메일로 다시 가입해도 처음부터 시작해요.</li>
        </ul>

        <p className="mt-6 text-[13px] text-ink-sub">떠나는 이유를 알려 주세요 (선택)</p>
        <div className="mt-2 flex gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              onClick={() => setReason(reason === r ? null : r)}
              className={`h-9 flex-1 rounded-full text-[12px] ${reason === r ? "bg-primary font-bold text-white" : "border border-line text-ink-sub"}`}
            >
              {r}
            </button>
          ))}
        </div>
        {reason === "기타" && (
          <div className="mt-3 rounded-xl border border-primary px-4 py-3">
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value.slice(0, 200))}
              placeholder="어떤 점이 아쉬웠는지 알려 주세요"
              rows={3}
              className="w-full resize-none text-[13px] outline-none placeholder:text-ink-muted"
            />
            <p className="text-right text-[11px] text-ink-muted">{detail.length}/200</p>
          </div>
        )}

        <Checkbox className="mt-6" checked={agree} onChange={setAgree}>
          안내 내용을 모두 확인했어요
        </Checkbox>

        <div className="mt-auto pt-8">
          <Button disabled={!agree} onClick={onWithdraw}>
            탈퇴하기
          </Button>
        </div>
      </div>
    </main>
  );
}
