"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import { getState } from "@/lib/store";

// F-13 앱 진입: 로고 화면(01-B, 링 구슬) → 구슬이 마스코트 몸통 자리로 커지며 마스코트 그림으로 겹쳐 바뀜 → 캐릭터 인트로(02-A)
type Step = "ring" | "move" | "intro";

// 마스코트(intro.webp 402×515) 좌표계에서 잡은 자리. 앞은 로고 화면의 구슬 자리, 뒤는 마스코트 몸통 자리
type Box = { x: number; y: number; w: number; h: number };
const pct = (b: Box) => ({ left: `${(b.x / 402) * 100}%`, top: `${(b.y / 515) * 100}%`, width: `${(b.w / 402) * 100}%`, height: `${(b.h / 515) * 100}%` });
const ORB = { from: { x: 112.5, y: 136, w: 177, h: 173.9 }, to: { x: 75.4, y: 62.8, w: 302.9, h: 297.6 } };

export default function SplashPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("ring");

  useEffect(() => {
    const t1 = setTimeout(() => {
      // 로그인 상태 유지를 켜고 로그인한 사용자는 인트로 없이 바로 홈으로
      const s = getState();
      if (s.loggedIn && s.keepLogin) {
        router.replace(s.character ? "/home" : "/saju");
        return;
      }
      setStep("move");
    }, 2000);
    // 구슬 이동 2.2s가 끝날 즈음 글자·버튼
    const t2 = setTimeout(() => setStep((v) => (v === "move" ? "intro" : v)), 4400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router]);

  const ring = step === "ring";
  const moved = !ring; // 구슬이 마스코트 자리로 커짐
  const shown = step === "intro";
  // 구슬이 절반쯤 커졌을 때부터 구슬 ↔ 마스코트 겹쳐 바뀜
  const swap = `opacity 1.2s ${"cubic-bezier(.4,0,.2,1)"} .8s`;
  const ease = "cubic-bezier(.55,0,.25,1)";
  const move = `left 2.2s ${ease}, top 2.2s ${ease}, width 2.2s ${ease}, height 2.2s ${ease}, transform 2.2s ${ease}`;

  return (
    <main
      className="relative flex min-h-dvh flex-col overflow-hidden px-6 pb-[74px]"
      style={{ background: "linear-gradient(to top, #fff 32.4%, #afecdf 100%)" }}
    >
      {/* 01-B 로고 화면 배경 (서서히 사라짐) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(to bottom, #fff 33.6%, #afecdf 100%)", opacity: ring ? 1 : 0, transition: `opacity 2s ${ease}` }}
        aria-hidden="true"
      />

      {/* 01-B 글자 */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[136px] flex flex-col items-center"
        style={{ opacity: ring ? 1 : 0, transition: `opacity .8s ${ease}` }}
        aria-hidden={!ring}
      >
        <p className="text-[15px] leading-[1.4] font-bold text-logo">나를 닮은 작은 우주</p>
        <h1 className="mt-[289px] text-[44px] leading-[1.4] font-extrabold tracking-[0.04em] text-logo">SA : I</h1>
      </div>

      {/* 02-A 마스코트: 구슬이 커지는 동안 겹쳐 나타남 */}
      <div className="absolute top-[83px] left-0 w-full max-w-[402px]" style={{ opacity: moved ? 1 : 0, transition: swap }}>
        <div className={shown ? "animate-[float_3s_ease-in-out_infinite]" : ""}>
          <Image src="/images/mascot/intro.webp" alt="SA:I 마스코트" width={402} height={515} priority className="w-full" />
        </div>
      </div>

      {/* 로고 구슬: 마스코트 몸통 자리로 커지며 옅어짐 */}
      <div className="pointer-events-none absolute top-[83px] left-0 aspect-[402/515] w-full max-w-[402px]" aria-hidden="true">
        <div className="absolute" style={{ ...pct(moved ? ORB.to : ORB.from), opacity: moved ? 0 : 1, transition: `${move}, ${swap}` }}>
          <Image src="/images/mascot/orb-ring.webp" alt="" fill priority sizes="402px" className="object-fill" />
        </div>
      </div>

      {/* Figma 02-A 반짝이 두 개 · 물방울 두 개 + 글자 · 버튼 (마스코트 다음에 나타남) */}
      <div
        className="pointer-events-none absolute inset-0 max-w-[402px]"
        style={{ opacity: shown ? 1 : 0, transition: `opacity .6s ${ease}` }}
        aria-hidden="true"
      >
        <Image
          src="/images/effects/star6.webp"
          alt=""
          width={276}
          height={300}
          className="absolute top-[178px] left-[50px] w-[42px] animate-[breathe_2.4s_ease-in-out_infinite]"
        />
        <Image
          src="/images/effects/star6.webp"
          alt=""
          width={276}
          height={300}
          className="absolute top-[168px] left-[86px] w-[32px] animate-[breathe_2.4s_ease-in-out_.6s_infinite]"
        />
        <Image
          src="/images/effects/bubble.webp"
          alt=""
          width={158}
          height={158}
          className="absolute top-[578px] right-[80px] w-[17px] animate-[float_3s_ease-in-out_infinite]"
        />
        <Image
          src="/images/effects/bubble.webp"
          alt=""
          width={158}
          height={158}
          className="absolute top-[570px] right-[60px] w-[13px] animate-[float_3s_ease-in-out_.5s_infinite]"
        />
      </div>
      <div
        className="relative mt-auto"
        style={{ opacity: shown ? 1 : 0, transform: shown ? "none" : "translateY(12px)", transition: `opacity .6s ${ease}, transform .6s ${ease}` }}
        aria-hidden={!shown}
      >
        <h1 className="text-[28px] leading-[1.3] font-bold tracking-[-0.02em] text-logo">
          나만의
          <br />
          작은 우주로 떠나볼까요?
        </h1>
        <Button className="mt-12" disabled={!shown} onClick={() => router.push("/login/email")}>
          시작하기
        </Button>
      </div>
    </main>
  );
}
