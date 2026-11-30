"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import DarkSheet from "@/components/galaxy/DarkSheet";
import RecordsDrawer from "@/components/galaxy/RecordsDrawer";
import StarMap, { GALAXY_BG } from "@/components/galaxy/StarMap";
import { CheckIcon, ChevronLeftIcon, MenuIcon } from "@/components/icons";
import Toast from "@/components/Toast";
import { ZODIAC_LABEL } from "@/lib/characters";
import { callName } from "@/lib/format";
import { allChats, allDays, ConstellationRequired, fetchGalaxy, fullDate, saveToday, todayStar, type GalaxyMonth } from "@/lib/records";
import { todayKey, useAppState } from "@/lib/store";
import { TALISMANS } from "@/mocks/talisman";

// 나의 은하계 (F-07, 피그마 「09 은하계」): 이번 달 별자리 윤곽 위에 부적을 저장한 날의 구간(희미한 점)과 조각을 남긴 날의 빛나는 별
// ?saving=1 부적 화면에서 저장하고 들어옴 (저장 완료 토스트) · ?lit=1 조각 저장 뒤 오늘 별 밝히기 · ?records=1 기록 모아보기 열기
function Galaxy() {
  const router = useRouter();
  const params = useSearchParams();
  const s = useAppState();
  const today = todayKey();
  const name = callName(s.character?.name ?? "몽이");
  const star = todayStar(s);

  const [galaxy, setGalaxy] = useState<GalaxyMonth | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(!!params.get("records"));
  const [toast, setToast] = useState(false);
  const [lighting, setLighting] = useState(!!params.get("lit"));

  useEffect(() => {
    const saving = !!params.get("saving");
    (saving ? saveToday() : Promise.resolve())
      .then(() => fetchGalaxy())
      .then((g) => {
        setGalaxy(g);
        if (saving) setToast(true);
      })
      .catch((e) => {
        // 이번 달 별자리부터 고르고 돌아와서 다시 저장
        if (e instanceof ConstellationRequired) router.replace(`/galaxy/constellation?next=${encodeURIComponent("/galaxy?saving=1")}`);
        else setFailed(true);
      });
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!lighting) return;
    const t = setTimeout(() => setLighting(false), 1400);
    return () => clearTimeout(t);
  }, [lighting]);

  const days = galaxy?.days ?? [];
  const lit = days.some((d) => d.saved);
  const picked = selected ? days.find((d) => d.date === selected) : undefined;

  let sheet: ReactNode = null;
  if (picked) {
    sheet = (
      <div className="absolute inset-x-10 bottom-6 z-10 rounded-[16px] border border-white/15 bg-black/50 px-5 py-4 text-white backdrop-blur animate-[pop-in_.2s_ease-out]">
        <p className="text-[15px] font-bold">{fullDate(picked.date)}</p>
        <p className="mt-1.5 text-[12px] text-white/70">오늘의 부적 · {TALISMANS[picked.talisman].name}</p>
        <p className="mt-1 text-[13px] text-white/90">{picked.memo}</p>
        <Link href={`/galaxy/day?date=${picked.date}`} className="mt-3 inline-block text-[13px] font-bold text-logo">
          그날의 기록 보기 ›
        </Link>
      </div>
    );
  } else if (failed) {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">은하계를 불러오지 못했어요</p>
        <p className="mt-1.5 text-[13px] text-white/75">인터넷 연결을 확인하고 다시 불러와 주세요.</p>
        <Button className="mt-5" onClick={() => location.reload()}>
          다시 불러오기
        </Button>
      </DarkSheet>
    );
  } else if (galaxy && lit && (star === "none" || star === "unsaved")) {
    sheet = (
      <DarkSheet>
        <p className="text-[17px] font-bold">오늘의 부적을 아직 뽑지 않았어요</p>
        <p className="mt-1.5 text-[13px] text-white/75">부적을 저장하면 오늘의 구간이 이어져요.</p>
        <Button className="mt-5" onClick={() => router.push("/talisman")}>
          오늘의 부적 뽑기
        </Button>
      </DarkSheet>
    );
  }

  return (
    <main
      className="relative flex h-dvh flex-col overflow-hidden text-white"
      style={{ background: GALAXY_BG }}
    >
      <header className="flex h-14 shrink-0 items-center px-4">
        <button type="button" aria-label="뒤로 가기" onClick={() => router.back()} className="-ml-1 flex h-9 w-9 items-center justify-center">
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold text-logo">나의 은하계</h1>
        <button type="button" aria-label="기록 모아보기" onClick={() => setDrawer(true)} className="ml-auto flex h-9 w-9 items-center justify-center">
          <MenuIcon className="h-6 w-6" />
        </button>
      </header>
      <p className="text-center text-[13px] text-white/85">기록할수록 나를 이해하는 별이 많아져요.</p>
      {galaxy?.constellation && (
        <p className="mx-auto mt-4 rounded-full border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold">
          이번 달 별자리 · {ZODIAC_LABEL[galaxy.constellation]}자리
        </p>
      )}

      {galaxy && !galaxy.constellation && (
        // 피그마 「09 · 별자리 선택 / 빈 상태」
        <>
          <div className="mt-[26dvh] flex flex-col items-center px-6 text-center">
            <Image src="/images/mascot/orb-ring.webp" alt="" width={145} height={145} className="w-[120px] animate-[float_3s_ease-in-out_infinite]" />
            <p className="mt-3 text-[22px] font-bold">아직 함께하는 별자리가 없어요</p>
            <p className="mt-3 text-[15px] leading-6 text-white/80">
              별자리를 만들고
              <br />
              나의 은하계 여행을 시작해 볼까요?
            </p>
          </div>
          <div className="mt-auto px-6 pb-[max(env(safe-area-inset-bottom),66px)]">
            <Button variant="glass" className="h-14 text-[17px] font-bold" onClick={() => router.push("/galaxy/constellation")}>
              별자리 선택하러 가기
            </Button>
          </div>
        </>
      )}
      {galaxy && lit && (
        <div className="mt-[13dvh] px-6" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <StarMap month={galaxy.month} today={today} days={days} selected={selected} lighting={lighting} onSelect={(k) => setSelected(k === selected ? null : k)} />
        </div>
      )}
      {galaxy?.constellation && !lit && (
        // 이번 달 첫 별 전 (피그마 「09 은하계 · ○○자리 선택 시」)
        <div className="mt-[22dvh] flex flex-col items-center">
          <Image src="/images/mascot/orb-ring.webp" alt="" width={145} height={145} className="w-[145px] animate-[float_3s_ease-in-out_infinite]" />
          <p className="mt-4 text-[13px] text-white/85">오늘의 부적을 뽑아 첫 별을 띄워 보세요</p>
        </div>
      )}
      {lighting && <p className="sr-only" aria-live="polite">별이 밝아지는 중이에요</p>}

      {sheet}
      <Toast show={toast} bottom={32} icon={<CheckIcon className="h-4 w-4 text-logo" strokeWidth={3} />}>
        오늘의 부적을 은하계에 저장했어요.
      </Toast>

      <RecordsDrawer open={drawer} onClose={() => setDrawer(false)} days={allDays(s)} chats={allChats(s)} characterName={name} />
    </main>
  );
}

export default function GalaxyPage() {
  return (
    <Suspense>
      <Galaxy />
    </Suspense>
  );
}
