"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import { callName, withSubject } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { DAY_ELEMENT_CARD, ELEMENTS, mockSajuMap as map, type ElementKey } from "@/mocks/saju";

// 다섯 기운을 오각형으로 놓는 자리 (가장 많은 기운이 맨 위)
const SPOTS = [
  { left: "50%", top: "0%", size: 96 },
  { left: "13%", top: "26%", size: 64 },
  { left: "87%", top: "26%", size: 64 },
  { left: "25%", top: "72%", size: 64 },
  { left: "75%", top: "72%", size: 64 },
];

// F-11 나의 사주 맵 · 쉬운 버전 (짧은 화면 3장 + 더 알아보기)
function SajuMap() {
  const router = useRouter();
  const forceError = useSearchParams().get("error") === "1"; // 에러 화면 확인용
  const { character } = useAppState();
  const name = callName(character?.name ?? "몽이");
  const [status, setStatus] = useState<"loading" | "error" | "done">("loading");
  const [page, setPage] = useState(0);
  const [info, setInfo] = useState<ElementKey | null>(null);

  useEffect(() => {
    setStatus("loading");
    // 실제로는 사주 맵 API 호출
    const t = setTimeout(() => setStatus(forceError ? "error" : "done"), 900);
    return () => clearTimeout(t);
  }, [forceError]);

  // 캐릭터 오행과 같은 기운으로 보여줌 (실제로는 사주 맵 API 응답)
  const dayElement = character?.element ?? map.dayElement;
  const card = DAY_ELEMENT_CARD[dayElement];
  const sorted = [...map.elements].sort((a, b) => b.value - a.value);
  const most = ELEMENTS[sorted[0].key];
  const empty = sorted.filter((e) => e.level === "empty").map((e) => ELEMENTS[e.key]);

  if (status === "loading") {
    return (
      <main className="flex min-h-dvh flex-col" aria-busy="true">
        <Header />
        <div className="flex flex-1 flex-col items-center px-5">
          <div className="relative mt-[24dvh] flex flex-col items-center">
            <div
              className="absolute -top-28 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(120,235,180,0.5) 0%, rgba(185,239,227,0.3) 40%, rgba(255,255,255,0) 70%)" }}
            />
            <Image src="/images/mascot/orb-star.webp" alt="" width={100} height={100} className="relative w-[92px] animate-[float_2s_ease-in-out_infinite]" />
            <Image src="/images/icons/hands.webp" alt="" width={80} height={36} className="relative -mt-1 w-[80px]" />
          </div>
          <h1 className="mt-16 text-[18px] font-bold">내 사주를 풀어 보고 있어요</h1>
          <p className="mt-2 text-[13px] text-ink-sub">태어난 날과 시간으로 8칸을 채우는 중이에요</p>
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-dvh flex-col">
        <Header back title="나의 사주 맵" />
        <div className="flex flex-1 flex-col items-center px-5 pb-8">
          {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={130} className="mt-[22dvh]" />}
          <h2 className="mt-5 text-[19px] font-bold">사주 맵을 불러오지 못했어요</h2>
          <p className="mt-1.5 text-center text-[14px] leading-[1.55] text-ink-sub">
            잠시 후 다시 불러와 주세요.
            <br />
            계속 안 되면 인터넷 연결을 확인해 주세요.
          </p>
          <Button className="mt-auto" onClick={() => router.replace("/saju-map")}>
            다시 불러오기
          </Button>
        </div>
      </main>
    );
  }

  const infoEl = info ? ELEMENTS[info] : null;
  const infoLevel = info ? map.elements.find((e) => e.key === info)!.level : null;

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back onBack={() => (page > 0 ? setPage(page - 1) : router.back())} title="나의 사주 맵" />
      <div className="flex justify-center gap-1.5 pt-1" aria-label={`3장 중 ${page + 1}번째`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === page ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-8">
        {page === 0 && (
          <div className="flex flex-col items-center text-center">
            {/* 캐릭터 그림 위쪽에 투명한 여백이 있어서 위로 당김 */}
            <div className="relative -mt-16 h-[333px] w-[266px]">
              {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={266} priority />}
              <Image src={ELEMENTS[dayElement].image} alt="" width={56} height={56} className="absolute top-[114px] left-[205px] w-[55px]" />
            </div>
            <p className="mt-6 text-[12px] text-ink-sub">{withSubject(name)} 본 나는</p>
            <h1 className="mt-1.5 text-[24px] font-bold">{card.title}</h1>
            <p className="mt-2 text-[13px] text-ink-sub">{card.short}</p>
            <div className="mt-5 flex gap-2">
              {card.tags.map((t) => (
                <span key={t} className="rounded-full border border-line px-3 py-1.5 text-[12px]">
                  #{t}
                </span>
              ))}
            </div>
            <Link href="/saju-map/table" className="mt-6 text-[13px] font-bold text-primary-dark">
              내 사주 표로 보기 ›
            </Link>
          </div>
        )}

        {page === 1 && (
          <>
            <h1 className="mt-6 text-center text-[22px] font-bold">내 안의 다섯 기운</h1>
            <div className="relative mx-auto mt-11 h-[336px] w-full max-w-[320px]">
              {sorted.map((e, i) => {
                const el = ELEMENTS[e.key];
                const spot = SPOTS[i];
                const isEmpty = e.level === "empty";
                return (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => setInfo(e.key)}
                    aria-label={`${el.name}, ${el.power} 뜻 보기`}
                    className="absolute flex -translate-x-1/2 flex-col items-center"
                    style={{ left: spot.left, top: spot.top }}
                  >
                    <span
                      className={`flex items-center justify-center rounded-full ${isEmpty ? "border border-dashed border-ink-muted/60" : ""}`}
                      style={{ width: spot.size, height: spot.size }}
                    >
                      <Image src={el.image} alt="" width={spot.size} height={spot.size} className={isEmpty ? "w-[70%] opacity-40" : "w-full"} />
                    </span>
                    <span className="mt-1 text-[13px] font-bold">{el.name}</span>
                    <span className="text-[11px] text-ink-sub">{el.short}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-[72px] text-center text-[14px] leading-[1.6]">
              {most.power}이 가장 커요.
              {empty.length > 0 && (
                <>
                  <br />
                  {empty[empty.length - 1].power}은 채워 가면 좋아요.
                </>
              )}
            </p>
            <p className="mt-3 text-center text-[12px] text-ink-muted">아이콘을 누르면 뜻을 알려 줘요</p>
          </>
        )}

        {page === 2 && (
          <>
            <h1 className="mt-6 text-center text-[22px] font-bold">나답게 쓰는 법</h1>
            <div className="mt-6 space-y-3">
              {map.usage.map((u) => (
                <div key={u.label} className="flex min-h-[98px] items-center gap-4 rounded-[14px] border border-line px-5 py-5">
                  <span className="text-[28px]" aria-hidden>
                    {u.icon}
                  </span>
                  <div>
                    <p className="text-[12px] text-ink-sub">{u.label}</p>
                    <p className="mt-1 text-[15px] font-bold">{u.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/saju-map/more" className="mx-auto mt-auto pt-8 text-[13px] font-bold text-primary-dark">
              사주 더 알아보기 ›
            </Link>
          </>
        )}

        <div className={`${page === 2 ? "pt-4" : "mt-auto pt-8"}`}>
          {page < 2 ? (
            <Button onClick={() => setPage(page + 1)}>다음</Button>
          ) : (
            <Button onClick={() => router.push(`/chat/room?q=${encodeURIComponent("내 사주에 대해 알려줘")}`)}>{callName(name)}에게 더 물어보기</Button>
          )}
        </div>
      </div>

      <BottomSheet open={!!info} onClose={() => setInfo(null)}>
        {infoEl && (
          <div className="flex flex-col items-center text-center">
            <Image src={infoEl.image} alt="" width={64} height={64} className="w-16" />
            <h2 className="mt-3 text-[17px] font-bold">
              {infoEl.name} · {infoEl.power}
            </h2>
            <p className="mt-2 text-[13px] leading-[1.6] text-ink-sub">
              {infoLevel === "empty" ? "나에게는 아직 비어 있어요." : infoLevel === "many" ? "나에게 가장 많은 기운이에요." : "나에게 적당히 있어요."}
              <br />
              {infoEl.meaning}
            </p>
            <Button className="mt-6" onClick={() => setInfo(null)}>
              확인
            </Button>
          </div>
        )}
      </BottomSheet>
    </main>
  );
}

export default function SajuMapPage() {
  return (
    <Suspense>
      <SajuMap />
    </Suspense>
  );
}
