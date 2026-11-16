"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import { ChevronRightIcon } from "@/components/icons";
import { useAppState } from "@/lib/store";
import { mockSajuMap as map } from "@/mocks/saju";

// 사주 맵 더 알아보기: 나를 만든 네 장면 (태어난 시간을 모르면 마지막 장면이 비어 있음)
export default function SajuMapMorePage() {
  const { saju } = useAppState();
  const unknownTime = saju ? saju.time === null : false;
  const scenes = unknownTime ? map.scenes.slice(0, 3) : map.scenes;

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="더 알아보기" />
      <div className="px-5 pb-10">
        <h1 className="mt-4 text-center text-[22px] font-bold">나를 만든 네 장면</h1>
        <p className="mt-2 text-center text-[13px] text-ink-sub">태어난 때를 네 장면으로 그렸어요.</p>
        <div className="mt-6 space-y-3">
          {scenes.map((s) => (
            <article key={s.pillar} className="rounded-[14px] border border-line p-3">
              <div className="relative h-[72px] overflow-hidden rounded-[10px]">
                <Image src={s.image} alt="" fill className="object-cover" />
              </div>
              <p className="mt-2 text-[11px] text-ink-sub">{s.pillar.split("· ")[1]}</p>
              <h2 className="mt-0.5 text-[15px] font-bold">{s.title}</h2>
            </article>
          ))}
          {unknownTime && (
            <article className="rounded-[14px] border border-line p-3">
              <div className="flex h-[72px] items-center justify-center rounded-[10px] border border-dashed border-line text-lg text-ink-muted">?</div>
              <p className="mt-2 text-[11px] text-ink-sub">속마음과 앞날</p>
              <h2 className="mt-0.5 text-[15px] font-bold">아직 비어 있는 장면</h2>
              <Link href="/my/saju?edit=time" className="mt-1 flex items-center text-[13px] font-semibold text-primary-dark">
                태어난 시간 입력하기 <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </article>
          )}
        </div>
      </div>
    </main>
  );
}
