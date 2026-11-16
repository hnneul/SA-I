"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

// F-13 / F-09: 시작하기를 누르면 나오는 로그인 화면 (02-B). 로그인은 이메일만 씀
export default function OnboardingPage() {
  const router = useRouter();

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-black px-5 pb-8">
      <div className="relative mt-[30dvh] flex justify-center">
        {/* 캐릭터 뒤 은은한 초록빛 (캐릭터보다 살짝 오른쪽 아래) */}
        <div className="absolute top-[calc(50%_-_177px)] left-[calc(50%_-_136px)] h-[382px] w-[382px] rounded-full" style={{ background: "radial-gradient(circle, rgba(40,140,115,0.45) 0%, rgba(0,0,0,0) 62%)" }} />
        <Image src="/images/effects/burst.webp" alt="" width={80} height={80} className="absolute -top-[67px] left-[calc(50%_-_136px)] w-[80px]" />
        <Image src="/images/mascot/wave.webp" alt="SA:I 마스코트" width={155} height={155} priority className="relative w-[155px]" />
      </div>

      <h1 className="relative mt-4 text-center text-[24px] font-bold text-white">SA : I에 오신 걸 환영해요</h1>
      <p className="relative mt-2 text-center text-[14px] leading-[1.55] text-white/85">
        나만의 해석과 오늘의 기록을
        <br />
        차곡차곡 모아보세요.
      </p>

      <div className="relative mt-auto">
        <Button
          variant="night"
          className="enabled:hover:border-primary enabled:hover:bg-primary active:border-primary active:bg-primary"
          onClick={() => router.push("/login/email")}
        >
          이메일로 계속하기
        </Button>
        <p className="mt-10 text-center text-[12px] text-white/80">
          <Link href="/my/terms" className="underline-offset-2">
            서비스 이용약관 및 개인정보 처리방침 동의
          </Link>
        </p>
      </div>
    </main>
  );
}
