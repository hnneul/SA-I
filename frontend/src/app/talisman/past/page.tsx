"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import { dayRecord, longDate } from "@/lib/records";
import { todayKey } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

// 지난 부적 크게 보기 (그날의 기록에서 부적을 누르면)
function PastTalisman() {
  const router = useRouter();
  const date = useSearchParams().get("date") ?? todayKey();
  const r = dayRecord(date);
  if (!r) return null;
  const t = TALISMANS[r.talisman];

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="지난 부적" />
      <div className="flex flex-1 flex-col items-center px-5 pb-8">
        <p className="mt-2 text-[13px] text-ink-sub">{longDate(date)}</p>
        <div className="mt-4">
          <TalismanCardImage id={t.id} width={220} glow priority />
        </div>
        <h1 className="relative mt-8 text-[20px] font-bold">{t.headline}</h1>
        <p className="relative mt-2 text-[13px] text-ink-sub">{t.tip}</p>
        <p className="mt-4 flex items-center gap-1 text-[12px] text-ink-sub">
          <Image src="/images/icons/galaxy.webp" alt="" width={14} height={14} className="w-3.5" />
          지난 부적은 다시 뽑을 수 없어요
        </p>
        <div className="mt-auto w-full pt-8">
          <Button onClick={() => router.back()}>그날의 기록으로 돌아가기</Button>
        </div>
      </div>
    </main>
  );
}

export default function PastTalismanPage() {
  return (
    <Suspense>
      <PastTalisman />
    </Suspense>
  );
}
