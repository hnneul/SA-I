"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import type { Element } from "@/lib/characterAssets";
import type { Zodiac } from "@/lib/characters";
import { callName } from "@/lib/format";

// F-18 탈퇴 완료
export default function WithdrawDonePage() {
  const router = useRouter();
  const name = (typeof window !== "undefined" && sessionStorage.getItem("sai-withdrawn-name")) || "몽이";
  const saved = typeof window !== "undefined" ? sessionStorage.getItem("sai-withdrawn-character") : null;
  const character = saved ? (JSON.parse(saved) as { zodiac: Zodiac; element: Element }) : null;

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8">
      <div className="mt-[23dvh] flex flex-col items-center text-center">
        {character ? (
          <CharacterImage zodiac={character.zodiac} element={character.element} size={160} />
        ) : (
          <Image src="/images/mascot/ring.webp" alt="" width={493} height={394} className="w-28" />
        )}
        <h1 className="mt-5 text-[20px] font-bold">탈퇴가 끝났어요</h1>
        <p className="mt-2 text-[13px] leading-5 text-ink-sub">
          그동안 {callName(name)}와 함께해 줘서 고마워요.
          <br />
          언제든 다시 만나요.
        </p>
      </div>
      <Button className="mt-auto" onClick={() => router.replace("/")}>
        처음 화면으로
      </Button>
    </main>
  );
}
