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

  const I = "/images/intro";
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-white from-[34%] to-[#afecdf] px-6 pb-[74px] animate-[fade-in_.5s_ease-out]">
      {/* 02-A 캐릭터 인트로: 행성 고리 캐릭터 (Figma 842:5995 좌표 그대로, 402 기준) */}
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-[700px] w-[402px] -translate-x-1/2 [&_img]:max-w-none">
        {/* 왼쪽 위 반짝이 두 개 */}
        <div className="absolute top-[162.81px] left-[73.23px] flex h-[74.764px] w-[69.553px] items-center justify-center">
          <div className="relative h-[56.529px] w-[63.525px] rotate-[103.21deg] overflow-hidden">
            <img alt="" src={`${I}/sparkle-sheet.webp`} className="absolute top-[-199.74%] left-[-111.56%] h-[371.53%] w-[330.61%]" />
          </div>
        </div>
        <div className="absolute top-[172.51px] left-[26.73px] flex h-[84.366px] w-[92.582px] items-center justify-center">
          <div className="relative h-[75.329px] w-[84.651px] rotate-[6.45deg] overflow-hidden">
            <img alt="" src={`${I}/sparkle-sheet.webp`} className="absolute top-[-199.74%] left-[-111.56%] h-[371.53%] w-[330.61%]" />
          </div>
        </div>

        <div className="absolute inset-0 animate-[float_3s_ease-in-out_infinite]">
          {/* 고리 뒤쪽 */}
          <div className="absolute top-[146px] left-[-48px] flex h-[513.293px] w-[634.51px] items-center justify-center">
            <img alt="" src={`${I}/ring-back.webp`} className="h-[282.358px] w-[568.364px] rotate-[-27.56deg]" />
          </div>
          {/* 몸 */}
          <div className="absolute top-[185.39px] left-[7.76px] flex h-[417.345px] w-[459.915px] items-center justify-center">
            <img alt="SA:I 마스코트" src={`${I}/body.webp`} className="h-[375.583px] w-[423.348px] rotate-[-5.94deg] object-cover" />
          </div>
          {/* 몸 안쪽 빛 */}
          <div className="absolute top-[294.64px] left-[128.87px] flex h-[203.063px] w-[260.349px] items-center justify-center">
            <div className="relative h-[139.245px] w-[228.494px] rotate-[-18.01deg]">
              <img alt="" src={`${I}/glow.svg`} className="absolute inset-[-48.26%_-29.41%] block" style={{ width: "158.82%", height: "196.52%" }} />
            </div>
          </div>
          <div className="absolute top-[260.25px] left-[94.32px] flex h-[197.501px] w-[287.073px] items-center justify-center">
            <div className="relative h-[160.778px] w-[266.704px] rotate-[-8.28deg]">
              <img alt="" src={`${I}/shine.svg`} className="absolute inset-[-30.28%_-28.63%_-30.28%_-25.09%] block" style={{ width: "153.72%", height: "160.56%" }} />
            </div>
          </div>
          {/* 얼굴: 입 · 눈 두 개 */}
          <div className="absolute top-[332.49px] left-[210.66px] flex h-[47.16px] w-[59.298px] items-center justify-center">
            <div className="relative h-[27.213px] w-[52.724px] rotate-[-25.34deg] overflow-hidden">
              <img alt="" src={`${I}/face-sheet.webp`} className="absolute top-[-463.75%] left-[-194.19%] h-[1280%] w-[990.97%]" />
            </div>
          </div>
          {[
            "top-[340.65px] left-[154px]",
            "top-[294.96px] left-[258.51px]",
          ].map((pos) => (
            <div key={pos} className={`absolute ${pos} flex h-[54.897px] w-[51.823px] items-center justify-center`}>
              <div className="relative h-[42.404px] w-[35.528px] rotate-[-30.92deg] skew-x-[-0.7deg] overflow-hidden">
                <img alt="" src={`${I}/face-sheet.webp`} className="absolute top-[-235.94%] left-[-123.44%] h-[800%] w-[1200%]" />
              </div>
            </div>
          ))}
          {/* 볼터치 */}
          <div className="absolute top-[377.29px] left-[157.24px] flex h-[44.627px] w-[60.154px] items-center justify-center">
            <div className="relative h-[30.502px] w-[53.654px] rotate-[-16.69deg] overflow-hidden">
              <img alt="" src={`${I}/blush-sheet.webp`} className="absolute top-[-667.47%] left-[-79.45%] h-[1233.74%] w-[1052.05%]" />
            </div>
          </div>
          <div className="absolute top-[311.66px] left-[283.79px] flex h-[56.475px] w-[61.261px] items-center justify-center">
            <div className="relative h-[30.502px] w-[53.654px] rotate-[143.4deg] -scale-y-100 overflow-hidden">
              <img alt="" src={`${I}/blush-sheet.webp`} className="absolute top-[-667.47%] left-[-79.45%] h-[1233.74%] w-[1052.05%]" />
            </div>
          </div>
          {/* 고리 앞쪽 (아래로 갈수록 흐려지는 마스크) */}
          <div className="absolute top-[259.15px] left-[12.53px] flex h-[401.143px] w-[575.977px] items-center justify-center">
            <img
              alt=""
              src={`${I}/ring-front.webp`}
              className="h-[155.852px] w-[568.364px] rotate-[-27.56deg]"
              style={{ maskImage: `url(${I}/ring-front-mask.svg)`, maskSize: "100% 100%", WebkitMaskImage: `url(${I}/ring-front-mask.svg)`, WebkitMaskSize: "100% 100%" }}
            />
          </div>
        </div>

        {/* 오른쪽 아래 작은 반짝이 */}
        <div className="absolute top-[569px] left-[269.34px] flex h-[64.236px] w-[83.658px] items-center justify-center">
          <div className="relative h-[33.325px] w-[76.875px] rotate-[-26.62deg] overflow-hidden">
            <img alt="" src={`${I}/sparkle-sheet.webp`} className="absolute top-[-440.34%] left-[-208.87%] h-[712.5%] w-[308.87%]" />
          </div>
        </div>
      </div>

      <div className="relative mt-auto">
        <h1 className="text-[28px] leading-[1.3] font-bold tracking-[-0.02em] text-black">
          나만의 작은
          <br />
          우주로 떠나볼까요?
        </h1>
        <Button className="mt-12" onClick={() => router.push("/onboarding")}>
          시작하기
        </Button>
      </div>
    </main>
  );
}
