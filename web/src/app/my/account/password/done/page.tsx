"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import { useAppState } from "@/lib/store";

// F-18 비밀번호 변경 완료
export default function PasswordDonePage() {
  const router = useRouter();
  const { character } = useAppState();

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8">
      <div className="mt-[23dvh] flex flex-col items-center text-center">
        {character ? (
          <CharacterImage zodiac={character.zodiac} element={character.element} size={160} />
        ) : (
          <Image src="/images/mascot/wave.webp" alt="" width={100} height={100} className="w-24" />
        )}
        <h1 className="mt-5 text-[20px] font-bold">비밀번호를 바꿨어요</h1>
        <p className="mt-2 text-[13px] text-ink-sub">다음에 로그인할 때 새 비밀번호를 입력해 주세요.</p>
      </div>
      <Button className="mt-auto" onClick={() => router.replace("/my/account")}>
        확인
      </Button>
    </main>
  );
}
