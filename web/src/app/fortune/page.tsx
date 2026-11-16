"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import { callName } from "@/lib/format";
import { dayRecord, longDate } from "@/lib/records";
import { todayKey, useAppState } from "@/lib/store";
import { fortuneFor, TALISMANS } from "@/mocks/talisman";

// 06-C 오늘의 운세 (3장: 부적과 한마디 → 오늘 보내는 법 → 은하계 저장 안내)
// ?date=YYYY-MM-DD 이면 지난 날 운세 (마지막 장 없이 2장)
function Fortune() {
  const router = useRouter();
  const s = useAppState();
  const date = useSearchParams().get("date") ?? todayKey();
  const isToday = date === todayKey();
  const name = callName(s.character?.name ?? "몽이");
  const record = dayRecord(date, s);
  const f = fortuneFor(date, s.notifications.personalize);
  const t = TALISMANS[record?.talisman ?? f.talisman];
  const pages = isToday ? 3 : 2;
  const [page, setPage] = useState(0);

  const next = () => (page < pages - 1 ? setPage(page + 1) : router.back());

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <Header back onBack={() => (page > 0 ? setPage(page - 1) : router.back())} title="오늘의 운세" />
      <div className="flex justify-center gap-1.5 pt-1" aria-label={`${pages}장 중 ${page + 1}번째`}>
        {Array.from({ length: pages }).map((_, i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === page ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-8">
        {page === 0 && (
          <>
            <div className="mt-5 flex justify-center">
              <TalismanCardImage id={t.id} width={196} priority />
            </div>
            <p className="mt-4 text-center text-[13px] text-ink-sub">{longDate(date)}</p>
            <h1 className="mx-auto mt-2 max-w-[240px] text-center text-[26px] leading-[1.3] font-bold text-balance">{t.headline}</h1>
            <p className="mt-3 text-center text-[14px] text-ink-sub">{t.tip}</p>
            <div className="mt-8 flex items-center gap-4 rounded-[12px] border border-line px-4 py-4">
              <span className="shrink-0 text-[12px] text-ink-sub">{name}</span>
              <p className="text-[14px] font-semibold">{f.characterSays}</p>
            </div>
          </>
        )}

        {page === 1 && (
          <>
            <h1 className="mt-6 text-[22px] font-bold">오늘은 이렇게 보내 봐요</h1>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {f.areas.map((a) => (
                <div key={a.name} className="rounded-[12px] border border-line px-4 py-4">
                  <p className="text-[15px] font-bold">{a.name}</p>
                  <p className={`mt-2 text-[12px] ${a.status === "쉬어 가요" ? "text-primary-dark" : "text-ink-sub"}`}>{a.status}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-[12px] border border-line px-4 py-4">
              <p className="text-[12px] text-ink-sub">오늘의 한 걸음</p>
              <p className="mt-2 text-[15px] font-bold">{f.step}</p>
            </div>
            <div className="mt-3 rounded-[12px] border border-line px-4 py-4">
              <p className="text-[12px] text-ink-sub">오늘은 쉬어 가요</p>
              <p className="mt-2 text-[15px] font-bold">{f.rest}</p>
            </div>
          </>
        )}

        {page === 2 && (
          <div className="flex flex-col items-center text-center">
            <Image src="/images/icons/galaxy.webp" alt="" width={110} height={110} className="mt-[10dvh] w-[100px]" />
            <h1 className="mt-14 text-[22px] leading-[1.4] font-bold">
              오늘의 부적을
              <br />
              은하계에 저장했어요
            </h1>
            <p className="mt-2 text-[13px] text-ink-sub">하루를 보낸 뒤 메모로 별을 밝혀 보세요.</p>
          </div>
        )}

        <div className="mt-auto space-y-2.5 pt-8">
          {page === 2 ? (
            <>
              <Button onClick={() => router.push("/galaxy?memo=1")}>메모 남기기</Button>
              <Button variant="outline" onClick={() => router.push(`/chat/room?q=${encodeURIComponent("오늘 운세에 대해 더 알려줘")}`)}>
                {callName(name)}에게 물어보기
              </Button>
            </>
          ) : (
            <Button onClick={next}>다음</Button>
          )}
        </div>
      </div>
    </main>
  );
}

export default function FortunePage() {
  return (
    <Suspense>
      <Fortune />
    </Suspense>
  );
}
