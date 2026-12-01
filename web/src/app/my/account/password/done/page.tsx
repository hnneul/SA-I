"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

// F-18 비밀번호 변경 완료 (15-C1c · 15-C2c, SA:I 보안 캐릭터)
export default function PasswordDonePage() {
  const router = useRouter();
  return (
    <main className="flex min-h-dvh flex-col px-6 pb-8">
      <div className="mt-[24dvh] flex flex-col items-center text-center">
        <Image src="/images/mascot/secure.webp" alt="" width={603} height={492} priority className="w-[201px]" />
        <h1 className="mt-2 text-[22px] leading-[1.35] font-bold">비밀번호를 바꿨어요</h1>
        <p className="mt-2 text-sm leading-[1.5] text-ink-sub">다음에 로그인할 때 새 비밀번호를 입력해 주세요.</p>
      </div>
      <Button className="mt-auto" onClick={() => router.replace("/my/account")}>
        확인
      </Button>
    </main>
  );
}
