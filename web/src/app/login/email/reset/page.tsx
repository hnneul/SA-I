"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordRules from "@/components/PasswordRules";
import TextField from "@/components/TextField";
import { passwordRules } from "@/lib/validate";
import { logout, resetPassword } from "@/mocks/auth";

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
  const match = !!confirm && confirm === pw;
  const valid = rules.mix && rules.length && match;

  const onSubmit = async () => {
    setLoading(true);
    const res = await resetPassword(pw);
    if (!res.ok) {
      setLoading(false);
      setServerError(res.message);
      return;
    }
    // 로그인에서 왔으면 복구 세션을 끊고 완료 화면에서 로그인 화면으로 보냄 (E4-M3)
    if (!fromMy) await logout();
    router.replace(fromMy ? "/my/account/password/done" : "/my/account/password/done?from=login");
  };

  return (
    <main className="flex min-h-dvh flex-col">
      {/* 15-C2b (로그인에서 오면 버튼만 다름) */}
      <Header back title={fromMy ? "비밀번호 찾기" : undefined} />
      <div className="flex flex-1 flex-col px-6 pt-6 pb-8">
        <h2 className="px-2 text-[22px] leading-[1.35] font-bold">새 비밀번호 설정</h2>
        <p className="mt-2 px-2 text-sm leading-[1.5] text-ink-sub">
          {email} 계정에 사용할
          <br />
          새로운 비밀번호를 입력해 주세요.
        </p>

        <div className="mt-6 space-y-6">
          <TextField
            aria-label="새 비밀번호"
            placeholder="새 비밀번호"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={pw}
            onChange={(v) => {
              setPw(v);
              setServerError("");
            }}
            error={serverError || undefined}
            invalid={!!pw && !(rules.mix && rules.length)}
            below={
              <PasswordRules
                value={pw}
                items={[
                  { ok: rules.mix, label: "영문·숫자 포함" },
                  { ok: rules.length, label: "8자 이상" },
                ]}
              />
            }
          />
          <TextField
            aria-label="비밀번호 확인"
            placeholder="새 비밀번호를 한 번 더 입력해 주세요"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={confirm}
            onChange={setConfirm}
            invalid={!!confirm && !match}
            below={<PasswordRules value={confirm} items={[{ ok: match, label: !confirm || match ? "비밀번호 일치" : "비밀번호가 일치하지 않아요" }]} />}
          />
        </div>

        <div className="mt-auto pt-8">
          <Button disabled={!valid || loading} onClick={onSubmit}>
            비밀번호 변경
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
