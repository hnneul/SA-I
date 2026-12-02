"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Header from "@/components/Header";
import BirthFields, { fieldLabel, type BirthFieldsValue } from "@/components/saju/BirthFields";
import GenderChips, { ExperienceChips } from "@/components/saju/GenderChips";
import { getState, submitSaju, type Gender, type SajuExperience } from "@/lib/store";
import { isUnder14 } from "@/lib/validate";

// F-01 나의 사주를 알려 주세요 (03) - 생년월일 · 태어난 시간 · 태어난 곳 · 성별 · 사주 경험
export default function SajuInputPage() {
  const router = useRouter();
  const saved = getState().saju;
  const [birth, setBirth] = useState<BirthFieldsValue>({
    date: saved,
    time: saved?.time ?? null,
    unknownTime: saved ? saved.time === null : false,
    place: saved?.place ?? null,
  });
  const [gender, setGender] = useState<Gender | null>(saved?.gender ?? null);
  const [experience, setExperience] = useState<SajuExperience | null>(saved?.experience ?? null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const under14 = !!birth.date && isUnder14(birth.date);
  const ready = !!birth.date && !under14 && (!!birth.time || birth.unknownTime) && !!birth.place && !!gender && !!experience;

  const onSubmit = async () => {
    if (!ready || !birth.date || !gender) return;
    const saju = { ...birth.date, time: birth.unknownTime ? null : birth.time, place: birth.place, gender, experience };
    setLoading(true);
    setFailed(false);
    try {
      // 응답의 캐릭터(일지 동물·일간 오행)는 소환 화면에서 씀. 03-I 계산 중 화면은 빨리 끝나도 최소 2초
      await Promise.all([submitSaju(saju), new Promise((r) => setTimeout(r, 2000))]);
      router.push("/summon");
    } catch {
      setFailed(true);
      setLoading(false); // 성공 때는 이동할 때까지 계산 중 화면 유지 (입력 화면이 잠깐 보이지 않게)
    }
  };

  // 03-I 사주 계산 중. 입력값은 이 컴포넌트 상태에 그대로 남음
  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col" aria-busy="true">
        <Header />
        <div className="relative mx-auto mt-[18dvh] flex flex-col items-center">
          <div
            className="absolute -top-24 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(120,235,180,0.55) 0%, rgba(220,250,200,0.35) 45%, rgba(255,255,255,0) 70%)" }}
          />
          <Image src="/images/mascot/orb-star.webp" alt="" width={120} height={120} priority className="relative w-[110px] animate-[float_2.4s_ease-in-out_infinite]" />
          <Image src="/images/icons/hands.webp" alt="" width={92} height={40} className="relative mt-3 w-[92px]" />
        </div>
        <div className="mt-16 text-center" role="status">
          <h2 className="text-[20px] font-bold">내 사주를 풀어 보고 있어요</h2>
          <p className="mt-2 text-[14px] text-ink-sub">태어난 날과 시간으로 8칸을 채우는 중이에요</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1 flex-col px-5 pt-2 pb-8">
        <h2 className="text-[20px] font-bold">나의 사주를 알려 주세요</h2>
        <p className="mt-1.5 text-[13px] text-ink-sub">입력한 정보는 사주 풀이에만 사용해요.</p>

        <div className="mt-6">
          <BirthFields value={birth} onChange={setBirth} />
        </div>

        <span className={`${fieldLabel} mt-6`}>성별</span>
        <GenderChips value={gender} onChange={setGender} />

        <p className="mt-6 mb-2 text-[13px] text-ink">맞춤 풀이를 위해 사주 경험을 알려 주세요.</p>
        <ExperienceChips value={experience} onChange={setExperience} />

        <div className="mt-auto pt-8">
          {under14 && (
            <p role="alert" className="mb-4 inline-block rounded-[10px] bg-[#fdeeee] px-3 py-2.5 text-[13px] text-error">
              SA:I는 만 14세 이상만 이용할 수 있어요.
            </p>
          )}
          {failed && (
            <p role="alert" className="mt-3 text-center text-[12px] text-error">
              결과를 불러오지 못했어요. 다시 시도해 주세요.
            </p>
          )}
          <Button disabled={!ready || loading} onClick={onSubmit}>
            {failed ? "다시 시도하기" : ready ? "나의 사주 캐릭터 만나기" : "결과 보기"}
          </Button>
        </div>
      </div>
    </main>
  );
}
