"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { callName } from "@/lib/format";

// F-18 탈퇴 완료
export default function WithdrawDonePage() {
  const router = useRouter();
  const name = (typeof window !== "undefined" && sessionStorage.getItem("sai-withdrawn-name")) || "몽이";

  return (
    <main className="flex min-h-dvh flex-col px-6 pb-8">
      <div className="my-auto flex flex-col items-center gap-2 text-center">
        <Image src="/images/mascot/ring.webp" alt="" width={493} height={394} className="w-[240px]" />
        <h1 className="mt-2 text-[22px] leading-[1.35] font-bold">탈퇴가 끝났어요</h1>
        <p className="text-sm leading-[1.5] text-ink-sub">
          그동안 {callName(name)}와 함께해 줘서 고마워요.
          <br />
          언제든 다시 만나요.
        </p>
      </div>
      <Button onClick={() => router.replace("/")}>
        처음 화면으로
      </Button>
    </main>
  );
}
