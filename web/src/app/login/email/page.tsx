"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Header from "@/components/Header";
import TextField from "@/components/TextField";
import { isEmail, isPassword } from "@/lib/validate";
import { completeLogin, loginWithEmail, sendEmailCode } from "@/lib/auth";

// F-09 이메일 로그인 (02-D)
export default function EmailLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  // 피그마 E1: 비밀번호 오류만 칸 테두리 빨강, 인증 안 된 계정은 「인증번호 다시 받기」 링크
  const [serverCode, setServerCode] = useState<string>();

  const emailError = submitted && !isEmail(email) ? "올바른 이메일 주소를 입력해 주세요" : undefined;
  const pwError = submitted && !isPassword(password) ? "영문과 숫자를 섞어 8자 이상 입력해 주세요" : undefined;

  const onSubmit = async () => {
    setSubmitted(true);
    if (!isEmail(email) || !isPassword(password)) return;
    setLoading(true);
    setServerError("");
    const res = await loginWithEmail(email, password);
    if (!res.ok) {
      setLoading(false);
      setServerError(res.message);
      setServerCode(res.code);
      return;
    }
    try {
      const destination = await completeLogin({ method: "email", keepLogin: keep, email });
      router.replace(destination);
    } catch {
      setLoading(false);
      setServerError("사용자 정보를 불러오지 못했어요. 다시 시도해 주세요.");
      setServerCode(undefined);
    }
  };

  // 인증 메일을 다시 보내고 E3로 이동
  const onResend = async () => {
    setLoading(true);
    const res = await sendEmailCode({ email });
    if (!res.ok) {
      setLoading(false);
      setServerError(res.message);
      setServerCode(undefined);
      return;
    }
    router.push(`/signup/email/verify?email=${encodeURIComponent(email.trim())}`);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!loading) onSubmit();
        }}
        className="flex flex-1 flex-col px-6 pt-4 pb-8"
      >
        <h2 className="px-2 text-[22px] leading-[1.35] font-bold">만나서 반가워요</h2>
        <p className="mt-2 px-2 text-sm leading-[1.5] text-ink-sub">가입한 이메일로 나의 우주에 들어가세요.</p>

        <div className="mt-6 space-y-6">
          <TextField
            label="이메일"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={setEmail}
            error={emailError}
          />
          <TextField
            label="비밀번호"
            placeholder="비밀번호"
            autoComplete="current-password"
            revealable
            revealStyle="icon"
            value={password}
            onChange={setPassword}
            error={pwError}
            invalid={serverCode === "invalid_credentials"}
            below={
              !pwError &&
              serverError && (
                <div className="mt-2 flex flex-col items-start gap-2">
                  <p className="text-[13px] leading-[1.4] font-medium text-error">{serverError}</p>
                  {serverCode === "email_not_confirmed" && (
                    <button
                      type="button"
                      onClick={onResend}
                      disabled={loading}
                      className="text-sm font-bold text-primary-dark underline underline-offset-2"
                    >
                      인증번호 다시 받기
                    </button>
                  )}
                </div>
              )
            }
          />
        </div>

        <div className="mt-8 flex items-center justify-between">
          <Checkbox checked={keep} onChange={setKeep}>
            로그인 상태 유지
          </Checkbox>
          <Link href="/login/email/find" className="text-sm font-medium underline underline-offset-2">
            비밀번호 찾기
          </Link>
        </div>

        <div className="mt-auto pt-10">
          <Button type="submit" disabled={loading}>
            로그인
          </Button>
          <p className="mt-4 text-center text-[13px] text-ink">
            처음 오셨나요?{" "}
            <Link href="/signup/email" className="font-bold text-ink underline underline-offset-2">
              이메일로 회원가입
            </Link>
          </p>
        </div>
      </form>
    </main>
  );
}
