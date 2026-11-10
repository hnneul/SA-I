"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import TextField from "@/components/TextField";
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
  const expired = sent && timer.left === 0;

  const onSend = async () => {
    if (!isEmail(email)) {
      setEmailError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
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
  };

  const onVerify = async () => {
    if (expired) {
      setCodeError("입력 시간이 지났어요. 인증번호를 다시 받아 주세요.");
      return;
    }
    setLoading(true);
    const res = await verifyCode(code);
    setLoading(false);
    if (!res.ok) {
      setCodeError(res.message);
      return;
    }
    router.replace(`/login/email/reset?email=${encodeURIComponent(email)}${fromMy ? "&from=my" : ""}`);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title={fromMy ? "비밀번호 찾기" : undefined} />
      <div className="flex flex-1 flex-col px-5 pt-2 pb-8">
        {!fromMy && (
          <>
            <h2 className="text-[20px] font-bold">비밀번호 찾기</h2>
            <p className="mt-1.5 text-[13px] text-ink-sub">가입한 이메일로 인증번호를 보내 드려요.</p>
          </>
        )}

        <div className={`${fromMy ? "mt-2" : "mt-7"} space-y-5`}>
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
              if (sent) setSent(false);
            }}
            error={emailError || undefined}
            right={
              <button
                type="button"
                onClick={onSend}
                disabled={!email || loading || !!emailError || (sent && timer.left > 120)}
                className={`-mr-4 ml-2 h-full shrink-0 border-l border-line px-4 text-[13px] ${sent ? "text-ink-muted" : "font-semibold text-ink disabled:font-normal disabled:text-ink-muted"}`}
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
                  남은 시간 <span className="ml-1 tabular-nums">{timer.label}</span>
                </p>
                <p className="mt-4 text-[13px] text-ink-sub">
                  메일을 받지 못했나요?{" "}
                  <button type="button" onClick={onSend} className="font-semibold text-primary-dark underline underline-offset-2">
                    인증번호 재전송
                  </button>
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mt-auto pt-8">
          <Button disabled={!sent || code.length < 6 || loading || !!codeError} onClick={onVerify}>
            인증 완료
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
