"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import StepBar from "@/components/StepBar";
import TextField from "@/components/TextField";
import { InfoIcon } from "@/components/icons";
import { useCountdown } from "@/lib/useCountdown";
import { isEmail } from "@/lib/validate";
import { sendResetCode, verifyCode } from "@/mocks/auth";

// F-09 비밀번호 찾기: 가입한 이메일로 인증번호 받기 → 인증 → 새 비밀번호 설정
// ?from=my 이면 마이 > 비밀번호 변경에서 온 것 (위쪽 제목, 끝나면 마이로)
function FindPassword() {
  const router = useRouter();
  const fromMy = useSearchParams().get("from") === "my";
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [loading, setLoading] = useState(false);
  const timer = useCountdown(0);
  const resendLock = useCountdown(0);
  const expired = sent && timer.left === 0;

  const onSend = async () => {
    if (!isEmail(email)) {
      setEmailError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    if (resendLock.left > 0) return;
    setLoading(true);
    const res = await sendResetCode(email);
    setLoading(false);
    if (!res.ok) {
      setEmailError(res.message);
      return;
    }
    setEmailError("");
    setSent(true);
    setCode("");
    setCodeError("");
    timer.restart(180);
    resendLock.restart(60);
  };

  const onVerify = async () => {
    if (expired) {
      setCodeError("입력 시간이 지났어요. 인증번호를 다시 받아 주세요.");
      return;
    }
    setLoading(true);
    const res = await verifyCode(email, code, "recovery");
    setLoading(false);
    if (!res.ok) {
      setCodeError(res.message);
      return;
    }
    router.replace(`/login/email/reset?email=${encodeURIComponent(email)}${fromMy ? "&from=my" : ""}`);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      {/* 로그인에서: 뒤로 + 로고 (E4-M1) · 마이에서: "비밀번호 찾기" 제목 (15-C2a) */}
      <Header back title={fromMy ? "비밀번호 찾기" : undefined} />
      <StepBar step={1} />
      <div className="flex flex-1 flex-col px-5 pt-5 pb-8">
        <h2 className="text-[20px] font-bold">{fromMy ? "이메일로 본인을 확인해 주세요" : "비밀번호 찾기"}</h2>
        <p className="mt-1.5 text-[13px] text-ink-sub">{fromMy ? "가입한 이메일로 인증번호를 보내드려요." : "가입한 이메일로 인증번호를 보내 드려요."}</p>

        <div className="mt-7 space-y-5">
          <TextField
            label="이메일"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(v) => {
              setEmail(v);
              setEmailError("");
              if (sent) {
                setSent(false);
                timer.restart(0);
                resendLock.restart(0);
              }
            }}
            error={emailError || undefined}
            right={
              <button
                type="button"
                onClick={onSend}
                disabled={!email || loading || !!emailError || resendLock.left > 0}
                className={`-mr-4 ml-2 h-full shrink-0 border-l border-line px-4 text-[13px] ${sent ? "text-ink-muted" : "text-ink underline underline-offset-2 disabled:text-ink-muted"}`}
              >
                {sent ? "전송 완료" : "인증번호 받기"}
              </button>
            }
          />
          <div>
            <TextField
              label="인증번호"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="인증번호 6자리를 입력해 주세요"
              value={code}
              disabled={!sent}
              onChange={(v) => {
                setCode(v.replace(/\D/g, "").slice(0, 6));
                setCodeError("");
              }}
              error={codeError || undefined}
            />
            {sent && (
              <>
                <p className="mt-2 text-[13px] text-ink-sub">
                  남은 시간 <span className="ml-1 text-error tabular-nums">{timer.label}</span>
                </p>
                <p className="mt-4 text-[13px] text-ink-sub">
                  메일을 받지 못했나요?{" "}
                  <button
                    type="button"
                    onClick={onSend}
                    disabled={resendLock.left > 0}
                    className="font-semibold text-primary-dark underline underline-offset-2 disabled:text-ink-muted"
                  >
                    {resendLock.left > 0 ? `${resendLock.label} 후 재전송` : "인증번호 재전송"}
                  </button>
                </p>
                <div className="mt-6 flex gap-2 rounded-[12px] border border-line px-4 py-3">
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-[12px] leading-5 text-ink-sub">
                    {fromMy ? "메일이 오지 않았나요?" : "이메일이 수신되지 않은 경우"}
                    <br />
                    스팸 메일함을 살펴보시거나
                    <br />
                    입력한 메일이 맞는지 다시 확인해 주세요.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-auto pt-8">
          <Button disabled={!sent || code.length < 6 || loading || !!codeError} onClick={onVerify}>
            {fromMy ? "다음" : "인증 완료"}
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function FindPasswordPage() {
  return (
    <Suspense>
      <FindPassword />
    </Suspense>
  );
}
