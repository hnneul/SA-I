"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import { getState } from "@/lib/store";

// F-13 앱 진입: 로고 화면(01-B, 링 구슬) → 구슬은 몸통 자리로 · 링은 몸을 감싸는 자리로 → 마스코트 → 캐릭터 인트로(02-A)
type Step = "ring" | "move" | "land" | "intro";

// 마스코트(intro.webp 402×515) 좌표계에서 잡은 자리. 앞은 로고 화면의 구슬 자리, 뒤는 마스코트 자리
type Box = { x: number; y: number; w: number; h: number };
const pct = (b: Box) => ({ left: `${(b.x / 402) * 100}%`, top: `${(b.y / 515) * 100}%`, width: `${(b.w / 402) * 100}%`, height: `${(b.h / 515) * 100}%` });
// 링 구슬 그림 (구슬 몸통과 함께 움직이다 서서히 사라짐)
const ORB = { from: { x: 112.5, y: 136, w: 177, h: 173.9 }, to: { x: 75.4, y: 62.8, w: 302.9, h: 297.6 } };
// 팔다리 달린 몸통 (구슬 크기 → 마스코트 몸통 크기)
const BODY = { from: { x: 85.1, y: 139.6, w: 221.4, h: 196.6 }, to: { x: 28.4, y: 69.3, w: 378.9, h: 336.4 } };
// 구슬 안 링 → 마스코트를 감싸는 기울어진 링
const RING = { from: { x: 127.5, y: 190.3, w: 156, h: 66.7 }, to: { x: -9.1, y: 142.6, w: 533.9, h: 221.1 } };

/** 이동하는 링 (연하게 · 처음엔 구슬 안 링과 겹쳐 있다가 빠져나옴) */
function ringStyle(moved: boolean, step: Step): React.CSSProperties {
  const ease = "cubic-bezier(.55,0,.25,1)";
  return {
    ...pct(moved ? RING.to : RING.from),
    transform: moved ? "rotate(-25deg)" : "none",
    transformOrigin: "49.1% 42.3%",
    opacity: step === "move" ? 0.7 : 0,
    transition: `left 2.2s ${ease}, top 2.2s ${ease}, width 2.2s ${ease}, height 2.2s ${ease}, transform 2.2s ${ease}, opacity ${step === "land" ? "1.4s" : ".6s"} ${ease}`,
  };
}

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
    const t2 = setTimeout(() => setStep((v) => (v === "move" ? "land" : v)), 4100);
    const t3 = setTimeout(() => setStep((v) => (v === "land" ? "intro" : v)), 5900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [router]);

  const ring = step === "ring";
  const moved = step !== "ring"; // 구슬·링이 마스코트 자리로 감
  const landed = step === "land" || step === "intro"; // 진짜 마스코트 그림으로 바뀜
  const shown = step === "intro";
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

      {/* 로고 구슬이 마스코트로: 구슬은 몸통 자리로, 안의 링은 연하게 빠져나와 몸을 감싸는 자리로 */}
      <div className="pointer-events-none absolute top-[83px] left-0 aspect-[402/515] w-full max-w-[402px]" aria-hidden="true">
        {/* 링 뒤쪽 (몸 뒤로 지나감) */}
        <div className="absolute" style={ringStyle(moved, step)}>
          <Image src="/images/mascot/morph-ring.webp" alt="" fill sizes="402px" className="object-fill" />
        </div>
        <div
          className="absolute"
          style={{
            ...pct(moved ? BODY.to : BODY.from),
            opacity: moved ? (landed ? 0 : 1) : 0,
            transition: `${move}, opacity ${landed ? `1.2s ${ease} .5s` : `1s ${ease} .3s`}`,
          }}
        >
          <Image src="/images/mascot/morph-body.webp" alt="" fill sizes="402px" className="object-fill" />
        </div>
        <div className="absolute" style={{ ...pct(moved ? ORB.to : ORB.from), opacity: ring ? 1 : 0, transition: `${move}, opacity 1.1s ${ease} .3s` }}>
          <Image src="/images/mascot/orb-ring.webp" alt="" fill priority sizes="180px" className="object-fill" />
        </div>
        {/* 링 앞쪽 (아래 반만 몸 앞으로) */}
        <div
          className="absolute"
          style={{
            ...ringStyle(moved, step),
            maskImage: "linear-gradient(to bottom, transparent 40%, #000 47%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 40%, #000 47%)",
          }}
        >
          <Image src="/images/mascot/morph-ring.webp" alt="" fill sizes="402px" className="object-fill" />
        </div>
      </div>

      {/* 02-A 마스코트: 흐릿하고 연한 상태에서 천천히 또렷해지며 얼굴이 떠오름 */}
      <div
        className="absolute top-[83px] left-0 w-full max-w-[402px]"
        style={{
          opacity: landed ? 1 : 0,
          filter: landed ? "blur(0) saturate(1) brightness(1)" : "blur(6px) saturate(.4) brightness(1.25)",
          transition: `opacity 1.6s ${ease}, filter 1.8s ${ease}`,
        }}
      >
        <div className={shown ? "animate-[float_3s_ease-in-out_infinite]" : ""}>
          <Image src="/images/mascot/intro.webp" alt="SA:I 마스코트" width={402} height={515} priority className="w-full" />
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
