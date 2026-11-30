"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Header from "@/components/Header";
import { saveMapView } from "@/mocks/sajuMap";

// F-11 03-H 사주 보기 방식 고르기: 쉬운 버전(나의 사주 맵) / 전통표(전통 만세력). 고른 방식은 저장해 다음부터 바로 감
export default function ViewChooser() {
  const router = useRouter();
  const go = (view: "easy" | "table") => {
    saveMapView(view);
    router.replace(`/saju-map/${view}`);
  };
  return (
    <main className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1 flex-col items-center px-6 pb-8">
        <div className="relative mt-[16dvh] flex items-center justify-center">
          <div
            className="absolute h-[300px] w-[300px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(120,235,190,0.55) 0%, rgba(215,245,190,0.35) 40%, rgba(255,255,255,0) 70%)" }}
          />
          <Image src="/images/mascot/orb-ring.webp" alt="" width={120} height={120} priority className="relative w-[118px]" />
        </div>
        <h1 className="mt-[72px] text-[24px] font-bold">사주맵에 오신 걸 환영해요!</h1>
        <p className="mt-2 text-[13px] text-ink-sub">나에게 더 맞는 맞춤 풀이를 위해 선택해 주세요!</p>
        <div className="mt-auto w-full space-y-3">
          <Button onClick={() => go("easy")}>쉬운 버전 보기</Button>
          <Button variant="outline" onClick={() => go("table")}>
            전통표로 보기
          </Button>
        </div>
      </div>
    </main>
  );
}
