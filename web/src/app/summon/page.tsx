"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import CharacterRive from "@/components/CharacterRive";
import Header from "@/components/Header";
import { getState, submitCharacter } from "@/lib/store";
import { characterNameError, isCharacterName } from "@/lib/validate";

// F-02 사주 캐릭터 생성 (Figma v4 · 캐릭터 소환): 두근두근 → 반가워요 → 이름 짓기 → 홈
type Step = "loading" | "born" | "name";

const glow = { background: "radial-gradient(circle, rgba(180,240,200,0.7) 0%, rgba(205,245,215,0.35) 40%, rgba(255,255,255,0) 70%)" };

export default function SummonPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("loading");
  const [name, setName] = useState("");
  // 사주 API가 돌려준 { zodiac, element } (사주 입력 화면에서 저장)
  const born = getState().sajuResult?.character;

  // 사주 결과 없이 들어오면 입력 화면으로
  useEffect(() => {
    if (!born) router.replace("/saju/input");
  }, [born, router]);

  // 두근두근 화면은 잠깐 보여주고 결과로 (실제로는 API 응답을 받으면 넘어감)
  useEffect(() => {
    if (step !== "loading") return;
    const t = setTimeout(() => setStep("born"), 2500);
    return () => clearTimeout(t);
  }, [step]);

  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const onMeet = async () => {
    // Figma: 버튼은 늘 눌리고, 조건에 안 맞으면 아래에 빨간 안내
    setTried(true);
    if (!isCharacterName(name) || saving) return;
    setSaving(true);
    setFailed(false);
    setServerError(null);
    try {
      await submitCharacter(name);
      router.replace("/home");
    } catch (e) {
      const { status, message } = e as Error & { status: number };
      // 로그인 만료 → 로그인(F-09), 사주 없음 → 사주 입력(03-A)
      if (status === 401) return router.replace("/login/email");
      if (status === 409) return router.replace("/saju/input");
      // 서버 이름 검사에 걸림 → 입력칸 아래 오류 문구
      if (status === 400) setServerError(message);
      // 연결 끊김·느림·서버 오류 → 안내 + 같은 버튼으로 재시도
      else setFailed(true);
      setSaving(false);
    }
  };

  if (!born) return null;

  if (step === "loading") {
    return (
      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white" aria-busy="true">
        <Header />
        <div className="px-6 pt-6">
          <h1 className="text-[20px] leading-[1.45] font-bold text-ink">
            두근두근,
            <br />
            <span className="text-logo">캐릭터</span>가 탄생하고 있어요 !
          </h1>
          <p className="mt-2 text-[13px] text-ink-sub">사주 에너지를 모아 새로운 친구를 깨우는 중이에요.</p>
        </div>
        <div className="absolute top-[38%] left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full animate-[breathe_2s_ease-in-out_infinite]" style={glow} />
        <Image
          src="/images/effects/star6.webp"
          alt=""
          width={98}
          height={87}
          className="absolute top-[41%] left-[48%] w-[98px] animate-[float_2s_ease-in-out_infinite]"
        />
        <Image
          src="/images/effects/burst.webp"
          alt=""
          width={134}
          height={119}
          className="absolute top-[54%] left-[26%] w-[134px] animate-[spin-slow_6s_linear_infinite]"
        />
      </main>
    );
  }

  if (step === "born") {
    return (
      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
        <h1 className="mt-[99px] text-center text-[20px] leading-[1.5] font-bold text-ink">반가워요, 오늘부터 함께할 친구예요</h1>
        <p className="mt-1 text-center text-[13px] text-ink-sub">나의 사주 에너지가 담긴 캐릭터가 깨어났어요.</p>
        <div className="relative flex flex-1 items-center justify-center">
          <div className="absolute h-[360px] w-[360px] rounded-full" style={glow} />
          <Image
            src="/images/effects/star6.webp"
            alt=""
            width={64}
            height={57}
            className="absolute top-[12%] right-[18%] w-16 animate-[float_2.6s_ease-in-out_infinite]"
          />
          <Image src="/images/effects/star4.webp" alt="" width={40} height={36} className="absolute top-[22%] right-[12%] w-8" />
          <Image src="/images/effects/burst.webp" alt="" width={92} height={81} className="absolute bottom-[14%] left-[6%] w-[92px]" />
          <div className="relative animate-[pop-in_.6s_ease-out]">
            {/* 등장 연출 뒤 1.3초에 인사 한 번, 끝나면 마지막 자세로 멈춤 */}
            <CharacterRive zodiac={born.zodiac} element={born.element} greetDelay={1300} className="w-[247px]" />
          </div>
        </div>
        <div className="px-6 pb-[43px]">
          <Button onClick={() => setStep("name")}>내 친구 이름 짓기</Button>
        </div>
      </main>
    );
  }

  const error = characterNameError(name) ?? serverError ?? (tried && !name ? "2자 이상 입력해 주세요." : null);
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      {/* 아래쪽 민트빛 */}
      <div
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[520px] w-[620px] -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(ellipse, rgba(200,245,215,0.9) 0%, rgba(225,250,235,0.5) 45%, rgba(255,255,255,0) 72%)" }}
      />
      <h1 className="relative mt-[236px] text-center text-[20px] leading-[1.5] font-bold text-ink">
        나와 함께 쑥쑥 자라날 캐릭터 !
        <br />
        어떤 닉네임을 붙여줄까요?
      </h1>
      <div className="relative mx-auto mt-[38px] w-[203px]">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value.slice(0, 20));
            setServerError(null);
          }}
          aria-label="캐릭터 닉네임"
          aria-invalid={!!error}
          aria-describedby="name-help"
          autoFocus
          className={`h-14 w-full rounded-[16px] border-[1.5px] bg-white text-center text-[15px] font-bold text-ink outline-none ${error ? "border-error" : "border-primary"}`}
        />
        <p id="name-help" className={`mt-2 text-center text-[12px] ${error ? "text-error" : "text-primary-dark"}`} aria-live="polite">
          {error ?? "2–8자 이내의 한글 또는 숫자"}
        </p>
      </div>
      <div className="relative mt-auto px-6 pb-[43px]">
        {failed && (
          <p role="alert" className="mb-3 text-center text-[13px] text-error">
            연결이 불안정해요. 다시 시도해 주세요.
          </p>
        )}
        <Button disabled={saving} onClick={onMeet}>
          {failed ? "다시 시도" : "캐릭터 만나러 가기"}
        </Button>
      </div>
    </main>
  );
}
