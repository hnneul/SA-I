"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import { getState } from "@/lib/store";

// F-13 앱 진입 연출: 로고 모션(01-A → 01-B) → 캐릭터 인트로(02-A)
type Step = "ring" | "star" | "intro";

export default function SplashPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("ring");

  useEffect(() => {
    const t1 = setTimeout(() => setStep("star"), 1200);
    const t2 = setTimeout(() => {
      // 로그인 상태 유지를 켜고 로그인한 사용자는 인트로 없이 바로 홈으로
      const s = getState();
      if (s.loggedIn && s.keepLogin) {
        router.replace(s.character ? "/home" : "/saju");
        return;
      }
      setStep("intro");
    }, 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router]);

  if (step !== "intro") {
    return (
      <main className="flex min-h-dvh flex-col items-center bg-gradient-to-b from-white from-30% to-mint-200 pt-[22dvh]">
        <p className="text-[13px] font-bold text-primary">나를 닮은 작은 우주</p>
        <div className="relative mt-8 h-[170px] w-[170px]">
          <Image
            src="/images/mascot/orb-ring.webp"
            alt=""
            fill
            priority
            className={`object-contain transition-opacity duration-500 ${step === "ring" ? "opacity-100" : "opacity-0"}`}
          />
          <Image
            src="/images/mascot/orb-star.webp"
            alt=""
            fill
            priority
            className={`object-contain transition-all duration-500 ${step === "star" ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
          />
        </div>
        <h1 className="mt-8 text-[44px] font-extrabold tracking-[0.08em] text-logo">SA : I</h1>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-black px-6 pb-[68px] animate-[fade-in_.5s_ease-out]">
      {/* 마스코트 뒤 은은한 초록빛 */}
      <div className="absolute top-[150px] left-[50px] h-[400px] w-[400px] rounded-full" style={{ background: "radial-gradient(circle, rgba(46,160,130,0.42) 0%, rgba(0,0,0,0) 66%)" }} />
      <Image
        src="/images/effects/burst.webp"
        alt=""
        width={96}
        height={96}
        className="absolute top-[124px] left-[38px] w-[96px] animate-[spin-slow_20s_linear_infinite]"
      />
      {/* 걷는 마스코트를 비스듬히 기울여 화면 오른쪽 밖으로 살짝 나가게 (시안 02-A) */}
      <div className="absolute top-[154px] left-[42px] w-[410px] animate-[float_3s_ease-in-out_infinite]">
        <Image src="/images/mascot/walk.webp" alt="SA:I 마스코트" width={410} height={410} priority className="w-full -rotate-[34.5deg]" />
      </div>
      <Image src="/images/effects/bubble.webp" alt="" width={24} height={24} className="absolute top-[576px] left-[280px] w-6" />
      <Image src="/images/effects/bubble.webp" alt="" width={16} height={16} className="absolute top-[570px] left-[311px] w-4" />
      <div className="relative mt-auto">
        <h1 className="text-[26px] leading-[1.4] font-bold text-white">
          나만의 작은
          <br />
          우주로 떠나볼까요?
        </h1>
        <Button className="mt-11" onClick={() => router.push("/onboarding")}>
          시작하기
        </Button>
      </div>
    </main>
  );
}
