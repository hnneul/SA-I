"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordChecks from "@/components/PasswordChecks";
import StepBar from "@/components/StepBar";
import TextField from "@/components/TextField";
import { passwordRules } from "@/lib/validate";
import { changePassword } from "@/mocks/auth";

const WRONG_CURRENT = "현재 비밀번호가 맞지 않아요. 다시 입력해 주세요.";

// F-18 비밀번호 변경 (마이 > 계정) · Figma 15-C1 2단계
// 1단계 현재 비밀번호 확인(15-C1a) → 2단계 새 비밀번호 설정(15-C1b) → 완료(15-C1c)
// 현재 비밀번호는 바꿀 때 함께 확인되므로, 틀리면 1단계로 돌아가 알려 줌
export default function ChangePasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [current, setCurrent] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = passwordRules(pw, current);
  const sameAsCurrent = !!pw && !rules.different;
  const newError = pwError || (sameAsCurrent ? "현재 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요." : "");
  const confirmError = confirm && confirm !== pw ? "비밀번호가 일치하지 않아요." : "";
  const valid = rules.mix && rules.length && rules.different && confirm === pw;

  const onSubmit = async () => {
    setLoading(true);
    const res = await changePassword(current, pw);
    setLoading(false);
    if (res.ok) {
      router.replace("/my/account/password/done");
      return;
    }
    if (res.message === WRONG_CURRENT) {
      setCurrentError(res.message);
      setStep(1);
      return;
    }
    setPwError(res.message);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back onBack={step === 2 ? () => setStep(1) : undefined} title="비밀번호 변경" />
      <StepBar step={step} />
      {step === 1 ? (
        <div className="flex flex-1 flex-col px-5 pt-5 pb-8">
          <h2 className="text-[20px] font-bold">현재 비밀번호를 입력해 주세요</h2>
          <p className="mt-1.5 text-[13px] text-ink-sub">계정 보안을 위해 한 번 더 확인해요.</p>
          <TextField
            className="mt-7"
            label="현재 비밀번호"
            placeholder="지금 쓰는 비밀번호를 입력해 주세요"
            autoComplete="current-password"
            revealable
            revealStyle="icon"
            value={current}
            onChange={(v) => {
              setCurrent(v);
              setCurrentError("");
            }}
            error={currentError || undefined}
          />
          <Link href="/login/email/find?from=my" className="mt-4 self-start text-[13px] text-primary-dark underline underline-offset-2">
            비밀번호를 잊으셨나요?
          </Link>
          <div className="mt-auto pt-8">
            <Button disabled={!current || !!currentError} onClick={() => setStep(2)}>
              다음
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col px-5 pt-5 pb-8">
          <h2 className="text-[20px] font-bold">새 비밀번호를 설정해 주세요</h2>
          <p className="mt-1.5 text-[13px] text-ink-sub">안전하게 사용할 비밀번호를 정해요.</p>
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
                setPwError("");
              }}
              error={newError || undefined}
              below={newError ? undefined : <PasswordChecks value={pw} rules={rules} />}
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
              비밀번호 변경하기
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
