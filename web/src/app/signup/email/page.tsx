"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AgreeGroup, { agreedRequired, EMPTY_AGREEMENTS, type Agreements } from "@/components/AgreeGroup";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordChecks from "@/components/PasswordChecks";
import TextField from "@/components/TextField";
import { isEmail, isPassword, isRealName, passwordRules, realNameError } from "@/lib/validate";
import { sendEmailCode } from "@/mocks/auth";

// F-09 이메일로 가입하기 (E1 · E2)
export default function EmailSignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState<Agreements>(EMPTY_AGREEMENTS);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // 입력을 시작한 칸만 에러 표시
  const nameError = realNameError(name);
  const emailError = email && !isEmail(email) ? "이메일 형식을 확인해 주세요" : undefined;
  const confirmError = confirm && confirm !== password ? "비밀번호가 일치하지 않습니다" : undefined;

  const valid = isRealName(name) && isEmail(email) && isPassword(password) && confirm === password && agreedRequired(agree);

  const onSubmit = async () => {
    if (!valid) return;
    setLoading(true);
    const res = await sendEmailCode({ name, email, password });
    setLoading(false);
    if (!res.ok) {
      setSubmitError(res.message);
      return;
    }
    // 다음 화면에서 가입 정보를 쓰기 위해 잠깐 보관 (비밀번호는 보관하지 않음)
    sessionStorage.setItem("sai-signup", JSON.stringify({ name, email, marketing: agree.marketing }));
    router.push(`/signup/email/verify?email=${encodeURIComponent(email)}`);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back />
      <div className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <h2 className="text-[22px] font-bold">이메일로 가입하기</h2>

        <div className="mt-7 space-y-5">
          <TextField label="이름" placeholder="이름을 입력해 주세요" autoComplete="name" value={name} onChange={setName} error={nameError} />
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
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={password}
            onChange={setPassword}
            below={<PasswordChecks value={password} rules={passwordRules(password)} />}
          />
          <TextField
            label="비밀번호 확인"
            revealable
            revealStyle="icon"
            placeholder="비밀번호를 한 번 더 입력해 주세요"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
            error={confirmError}
          />
        </div>

        <div className="mt-7">
          <AgreeGroup value={agree} onChange={setAgree} />
        </div>

        <div className="mt-auto pt-8">
          {submitError && <p className="mb-3 text-center text-[13px] text-error">{submitError}</p>}
          <Button disabled={!valid || loading} onClick={onSubmit}>
            인증번호 받기
          </Button>
        </div>
      </div>
    </main>
  );
}
