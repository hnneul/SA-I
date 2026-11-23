import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";

// F-01 사주 정보 입력 시작 (03)
export default function SajuIntroPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <div className="relative mx-auto mt-[22dvh] flex flex-col items-center">
          <div
            className="absolute -top-28 left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(120,235,180,0.55) 0%, rgba(185,239,227,0.3) 40%, rgba(255,255,255,0) 70%)" }}
          />
          <Image
            src="/images/mascot/orb-ring.webp"
            alt=""
            width={120}
            height={120}
            priority
            className="relative w-[112px] animate-[float_3s_ease-in-out_infinite]"
          />
          <Image src="/images/icons/hands.webp" alt="" width={92} height={40} className="relative -mt-1 w-[92px]" />
        </div>

        <h1 className="mt-20 text-center text-[22px] font-bold">
          나를 알아가는 <span className="text-logo">첫걸음</span>
        </h1>
        <p className="mt-3 text-center text-[13px] leading-[1.6] text-ink-sub">
          태어난 정보를 알려주시면
          <br />
          나의 성향과 오늘의 부적의 소개해드릴게요.
        </p>

        <Link
          href="/saju/input"
          className="mt-auto flex h-[52px] items-center justify-center rounded-xl bg-primary text-base font-semibold text-white active:bg-primary-dark"
        >
          사주 정보 입력하기
        </Link>
      </div>
    </main>
  );
}
