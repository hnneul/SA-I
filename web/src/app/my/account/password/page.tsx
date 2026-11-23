"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordRules from "@/components/PasswordRules";
import TextField from "@/components/TextField";
import { passwordRules } from "@/lib/validate";
import { changePassword } from "@/mocks/auth";

// F-18 비밀번호 변경 (마이 > 계정)
export default function ChangePasswordPage() {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = passwordRules(pw, current);
  const pwError =
    pw && current && !rules.different
      ? "현재 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요."
      : pw && !rules.mix && rules.length
        ? "영문과 숫자를 섞어 입력해 주세요."
        : pw && rules.mix && !rules.length
          ? "8자 이상 입력해 주세요."
          : "";
  const confirmError = confirm && confirm !== pw ? "비밀번호가 일치하지 않아요." : "";
  const valid = !!current && rules.mix && rules.length && rules.different && confirm === pw;

  const onSubmit = async () => {
    setLoading(true);
    const res = await changePassword(current, pw);
    setLoading(false);
    if (!res.ok) {
      setCurrentError(res.message);
      return;
    }
    router.replace("/my/account/password/done");
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="비밀번호 변경" />
      <div className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <TextField
          label="현재 비밀번호"
          placeholder="지금 쓰는 비밀번호를 입력해 주세요"
          autoComplete="current-password"
          revealable
          value={current}
          onChange={(v) => {
            setCurrent(v);
            setCurrentError("");
          }}
          error={currentError || undefined}
        />
        <Link href="/login/email/find?from=my" className="mt-3 self-start text-[13px] text-ink underline underline-offset-2">
          비밀번호를 잊으셨나요?
        </Link>

        <TextField
          className="mt-6"
          label="새 비밀번호"
          placeholder="새 비밀번호"
          autoComplete="new-password"
          revealable
          value={pw}
          onChange={setPw}
          error={pwError || undefined}
          below={<PasswordRules rules={rules} differentLabel="현재 비밀번호와 다르게" />}
        />
        <TextField
          className="mt-5"
          label="비밀번호 확인"
          placeholder="새 비밀번호를 한 번 더 입력해 주세요"
          autoComplete="new-password"
          revealable
          value={confirm}
          onChange={setConfirm}
          error={confirmError || undefined}
        />

        <div className="mt-auto pt-8">
          <Button disabled={!valid || loading || !!currentError} onClick={onSubmit}>
            비밀번호 변경하기
          </Button>
        </div>
      </div>
    </main>
  );
}
