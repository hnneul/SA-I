"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AgreeGroup, { agreedRequired, EMPTY_AGREEMENTS, type Agreements } from "@/components/AgreeGroup";
import Button from "@/components/Button";
import Header from "@/components/Header";
import PasswordRules from "@/components/PasswordRules";
import TextField from "@/components/TextField";
import { isEmail, isPassword, isUserName, passwordRules, userNameError } from "@/lib/validate";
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
  const nameError = userNameError(name);
  const emailError = email && !isEmail(email) ? "이메일 형식을 확인해 주세요" : undefined;
  const match = confirm === password;
  const rules = passwordRules(password);

  const valid = isUserName(name) && isEmail(email) && isPassword(password) && !!confirm && match && agreedRequired(agree);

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
      {/* E2: 라벨 없이 placeholder가 칸 이름, 입력칸→안내 6 */}
      <div className="flex flex-1 flex-col px-6 pt-2">
        <h2 className="px-2 text-[22px] leading-[1.35] font-bold">이메일로 가입하기</h2>

        <div className="mt-[22px] space-y-5 [&>div>p]:mt-1.5 [&>div>ul]:mt-1.5">
          <TextField
            aria-label="이름"
            placeholder="이름"
            autoComplete="name"
            value={name}
            onChange={setName}
            error={nameError}
            hint="한글·영문·숫자 1~8자"
          />
          <TextField
            aria-label="이메일"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="이메일"
            value={email}
            onChange={setEmail}
            error={emailError}
          />
          <TextField
            aria-label="비밀번호"
            placeholder="비밀번호"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={password}
            onChange={setPassword}
            invalid={!!password && !(rules.mix && rules.length)}
            below={
              <PasswordRules
                value={password}
                items={[
                  { ok: rules.mix, label: "영문·숫자 포함" },
                  { ok: rules.length, label: "8자 이상" },
                ]}
              />
            }
          />
          <TextField
            aria-label="비밀번호 확인"
            placeholder="비밀번호 확인"
            autoComplete="new-password"
            revealable
            revealStyle="icon"
            value={confirm}
            onChange={setConfirm}
            invalid={!!confirm && !match}
            below={<PasswordRules value={confirm} items={[{ ok: match, label: !confirm || match ? "비밀번호 일치" : "비밀번호가 일치하지 않아요" }]} />}
          />
        </div>

        <div className="mt-8">
          <AgreeGroup value={agree} onChange={setAgree} />
        </div>

        {/* 버튼은 화면 아래에 고정 */}
        <div className="sticky bottom-0 -mx-6 mt-auto bg-white px-6 pt-[30px] pb-8">
          {submitError && <p className="mb-3 text-center text-[13px] text-error">{submitError}</p>}
          <Button disabled={!valid || loading} onClick={onSubmit}>
            인증번호 받기
          </Button>
        </div>
      </div>
    </main>
  );
}
