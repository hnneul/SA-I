"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordRules from "@/components/PasswordRules";
import TextField from "@/components/TextField";
import { useAppState } from "@/lib/store";
import { passwordRules } from "@/lib/validate";
import { changePassword, verifyCurrentPassword } from "@/mocks/auth";

const WRONG_CURRENT = "현재 비밀번호가 맞지 않아요. 다시 입력해 주세요.";

// F-18 비밀번호 변경 (마이 > 계정) · Figma 15-C1
// 현재 비밀번호 확인(15-C1a) → 새 비밀번호 설정(15-C1b) → 완료(15-C1c)
// 현재 비밀번호는 「다음」에서 확인. 바꿀 때 서버가 한 번 더 보므로 그때 틀려도 첫 화면으로 돌아가 알려 줌
export default function ChangePasswordPage() {
  const router = useRouter();
  const email = useAppState().user?.email;
  const [step, setStep] = useState<1 | 2>(1);
  const [current, setCurrent] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = passwordRules(pw);
  const match = !!confirm && confirm === pw;
  const valid = rules.mix && rules.length && match;

  const onNext = async () => {
    if (!email) return;
    setLoading(true);
    const res = await verifyCurrentPassword(email, current);
    setLoading(false);
    if (res.ok) setStep(2);
    else setCurrentError(res.message);
  };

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
      {step === 1 ? (
        <div className="flex flex-1 flex-col px-6 pt-6 pb-8">
          <h2 className="px-2 text-[22px] leading-[1.35] font-bold">현재 비밀번호 확인</h2>
          <p className="mt-2 px-2 text-sm leading-[1.5] text-ink-sub">계정 보안을 위해 한 번 더 확인해요.</p>
          <TextField
            className="mt-6"
            aria-label="현재 비밀번호"
            placeholder="현재 비밀번호를 입력해 주세요"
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
          <Link href="/login/email/find?from=my" className="mt-2 flex h-11 items-center self-start px-2 text-sm text-primary-dark underline">
            비밀번호를 잊으셨나요?
          </Link>
          <div className="mt-auto pt-8">
            <Button disabled={!current || !!currentError || loading} onClick={onNext}>
              다음
            </Button>
          </div>
        </div>
      ) : (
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
                setPwError("");
              }}
              error={pwError || undefined}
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
      )}
    </main>
  );
}
