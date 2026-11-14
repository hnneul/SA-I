"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import CodeInput from "@/components/CodeInput";
import Header from "@/components/Header";
import { CheckIcon } from "@/components/icons";
import { completeLogin } from "@/lib/auth";
import { useCountdown } from "@/lib/useCountdown";
import { sendEmailCode, verifyCode } from "@/mocks/auth";

// F-09 이메일 인증 (E3 · E4, 인증번호 재전송)
function VerifyEmail() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const timer = useCountdown(180);
  // 재전송은 1분에 한 번
  const lock = useCountdown(0);
  const [resent, setResent] = useState(false);
  const lockLeft = lock.left;

  const onResend = async () => {
    if (lock.left > 0) return;
    await sendEmailCode();
    setError("");
    timer.restart();
    lock.restart(60);
    setResent(true);
  };

  const onSubmit = async () => {
    setLoading(true);
    const res = await verifyCode(code);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    const saved = JSON.parse(sessionStorage.getItem("sai-signup") ?? "{}");
    sessionStorage.removeItem("sai-signup");
    router.replace(completeLogin({ method: "email", keepLogin: true, name: saved.name, email }));
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back />
      <div className="relative flex flex-1 flex-col px-5 pb-8">
        {resent && lockLeft > 0 && (
          <div className="absolute top-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-primary/30 bg-mint-50 px-3.5 py-2 text-[13px] font-medium whitespace-nowrap text-ink animate-[fade-in_.3s]">
            <CheckIcon className="h-3.5 w-3.5 text-primary" strokeWidth={3} />새 인증번호를 전송했어요
          </div>
        )}
        <Image src="/images/mascot/letter.webp" alt="" width={120} height={120} className="mx-auto mt-14 w-[150px]" priority />
        <h2 className="mt-5 text-center text-[22px] font-bold">이메일을 확인해주세요</h2>
        <p className="mt-2 text-center text-[14px] leading-[1.55] text-ink-sub">
          {resent ? (
            <>
              메일이 오지 않았나요?
              <br />
              이메일 주소를 확인하거나 다시 받아 보세요.
            </>
          ) : (
            <>
              {email}으로
              <br />
              6자리 인증번호를 보냈어요.
            </>
          )}
        </p>

        <div className="mt-7">
          <CodeInput
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            error={!!error}
          />
        </div>
        {error && <p className="mt-2 text-center text-[13px] text-error">{error}</p>}
        <p className="mt-3 text-center text-[14px] text-ink-sub">
          남은 시간 <span className="text-error tabular-nums">{timer.label}</span>
        </p>

        {resent && lockLeft > 0 ? (
          <div className="mt-6 rounded-xl border border-line px-4 py-3">
            <p className="text-[14px] font-bold">인증번호 재전송</p>
            <p className="mt-0.5 text-[13px] text-ink-sub">
              재전송은{" "}
              <span className="text-error tabular-nums">{lock.label}</span>{" "}
              후에 다시 할 수 있어요.
            </p>
          </div>
        ) : (
          <p className="mt-6 text-center text-[14px] text-ink-sub">
            메일을 받지 못했나요?{" "}
            <button type="button" onClick={onResend} className="font-semibold text-primary underline underline-offset-2">
              인증번호 재전송
            </button>
          </p>
        )}

        <div className="mt-auto pt-8">
          <Button disabled={code.length < 6 || timer.left === 0 || loading} onClick={onSubmit}>
            인증 완료
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmail />
    </Suspense>
  );
}
