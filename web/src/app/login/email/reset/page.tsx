"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordChecks from "@/components/PasswordChecks";
import PasswordRules from "@/components/PasswordRules";
import StepBar from "@/components/StepBar";
import TextField from "@/components/TextField";
import { completeLogin } from "@/lib/auth";
import { passwordRules } from "@/lib/validate";
import { resetPassword } from "@/mocks/auth";

// F-09 새 비밀번호 설정 (비밀번호 찾기 인증 후)
function ResetPassword() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const fromMy = params.get("from") === "my";
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const rules = passwordRules(pw);
  const pwError = serverError;
  const confirmError = confirm && confirm !== pw ? "비밀번호가 일치하지 않아요." : "";
  const valid = rules.mix && rules.length && rules.different && confirm === pw;

  const onSubmit = async () => {
    setLoading(true);
    const res = await resetPassword(pw);
    if (!res.ok) {
      setLoading(false);
      setServerError(res.message);
      return;
    }
    if (fromMy) {
      router.replace("/my/account/password/done");
      return;
    }
    try {
      const destination = await completeLogin({ method: "email", keepLogin: true, email });
      router.replace(destination);
    } catch {
      setLoading(false);
      setServerError("사용자 정보를 불러오지 못했어요. 다시 시도해 주세요.");
    }
  };

  return (
    <main className="flex min-h-dvh flex-col">
      {/* 로그인에서: E4-M2 · 마이에서: 15-C2b */}
      <Header back title={fromMy ? "비밀번호 찾기" : undefined} />
      <StepBar step={2} />
      <div className="flex flex-1 flex-col px-5 pt-5 pb-8">
        {fromMy ? (
          <>
            <h2 className="text-[20px] font-bold">새 비밀번호를 설정해 주세요</h2>
            <p className="mt-1.5 text-[13px] text-ink-sub">안전하게 사용할 비밀번호를 정해요.</p>
          </>
        ) : (
          <>
            <h2 className="text-[20px] font-bold">새 비밀번호 설정</h2>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-ink-sub">
              {email} 계정에 사용할
              <br />
              새로운 비밀번호를 입력해 주세요.
            </p>
          </>
        )}

        <div className="mt-7 space-y-5">
          <TextField
            label="새 비밀번호"
            placeholder="새 비밀번호"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={pw}
            onChange={(v) => {
              setPw(v);
              setServerError("");
            }}
            error={pwError || undefined}
            below={
              fromMy ? (
                <PasswordRules rules={rules} differentLabel="이전 비밀번호와 다르게" />
              ) : pwError ? undefined : (
                <PasswordChecks value={pw} rules={rules} />
              )
            }
          />
          <TextField
            label="비밀번호 확인"
            placeholder="새 비밀번호를 한 번 더 입력해 주세요"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={confirm}
            onChange={setConfirm}
            error={confirmError || undefined}
          />
        </div>

        <div className="mt-auto pt-8">
          <Button disabled={!valid || loading} onClick={onSubmit}>
            {fromMy ? "비밀번호 변경하기" : "비밀번호 변경하고 로그인"}
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
