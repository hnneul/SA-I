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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 사유는 화면에서만 고르고 저장하지 않음 (탈퇴하면 계정 데이터를 모두 지우기 때문)
  const onWithdraw = async () => {
    setBusy(true);
    setError("");
    const res = await fetch("/api/users/me", { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      setBusy(false);
      setError("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }
    sessionStorage.setItem("sai-withdrawn-name", name);
    resetState();
    router.replace("/my/withdraw/done");
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="회원 탈퇴" />
      <div className="flex flex-1 flex-col px-6 pt-3 pb-8">
        <h1 className="px-2 text-[22px] leading-[1.35] font-bold">
          탈퇴하기 전에
          <br />꼭 확인해 주세요
        </h1>
        <ul className="mt-6 flex flex-col gap-3 rounded-[20px] border border-line p-5 text-sm leading-[1.5]">
          {[`내 사주 정보와 캐릭터 ${name}, 대화 기록, 은하계에 모은 별이 모두 지워져요.`, "지운 정보는 다시 되돌릴 수 없어요.", "같은 이메일로 다시 가입해도 처음부터 시작해요."].map((t) => (
            <li key={t} className="flex gap-2">
              <span className="text-ink-sub">•</span>
              <span className="flex-1">{t}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 px-2 text-sm font-medium text-ink-sub">떠나는 이유를 알려 주세요 (선택)</p>
        <div className="mt-2 flex gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              onClick={() => setReason(reason === r ? null : r)}
              className={`h-11 flex-1 rounded-full ${reason === r ? "bg-primary text-base font-bold text-white" : "border border-line text-sm font-medium text-ink-sub"}`}
            >
              {r}
            </button>
          ))}
        </div>
        {reason === "기타" && (
          <div className="mt-2 flex h-[120px] flex-col justify-between gap-2 rounded-[20px] border-[1.5px] border-primary p-3">
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value.slice(0, 200))}
              placeholder="어떤 점이 아쉬웠는지 알려 주세요"
              autoFocus
              className="w-full flex-1 resize-none text-base leading-[1.5] outline-none placeholder:text-ink-sub"
            />
            <p className="text-right text-[13px] font-medium text-ink-sub">{detail.length}/200</p>
          </div>
        )}

        <Checkbox lg className="mt-6" checked={agree} onChange={setAgree}>
          안내 내용을 모두 확인했어요
        </Checkbox>

        <div className="mt-auto pt-8">
          {error && <p className="mb-3 text-center text-[13px] text-error">{error}</p>}
          <Button disabled={!agree || busy} onClick={onWithdraw}>
            탈퇴하기
          </Button>
        </div>
      </div>
    </main>
  );
}
