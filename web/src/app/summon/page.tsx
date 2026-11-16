"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import CharacterRive from "@/components/CharacterRive";
import Header from "@/components/Header";
import { callName, withSubject } from "@/lib/format";
import { getState, setState } from "@/lib/store";
import { characterNameError, isCharacterName } from "@/lib/validate";
import { characterFromSaju } from "@/mocks/saju";

// F-02 사주 캐릭터 생성 (04 소환 중 · 05 캐릭터 결과)
type Step = "star" | "name" | "loading" | "born";

const darkBg = "bg-ink";

export default function SummonPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("star");
  const [name, setName] = useState("");
  const saju = getState().saju;
  // 실제로는 사주 API가 돌려준 { zodiac, element } 를 씀
  const born = characterFromSaju(saju ?? { year: 2004 });

  // 두근두근 화면은 잠깐 보여주고 결과로 (실제로는 API 응답을 받으면 넘어감)
  useEffect(() => {
    if (step !== "loading") return;
    const t = setTimeout(() => setStep("born"), 2500);
    return () => clearTimeout(t);
  }, [step]);

  const onMeet = () => {
    if (!isCharacterName(name)) return;
    setState({ character: { ...born, name } });
    setStep("loading");
  };

  if (step === "star") {
    return (
      <main className={`flex min-h-dvh flex-col ${darkBg}`}>
        <Header tone="dark" />
        <h1 className="mt-14 text-center text-[22px] leading-[1.45] font-bold text-white">
          어떤 캐릭터를
          <br />
          함께 키워가게 될까?
        </h1>
        <p className="mt-6 text-center text-[13px] text-white/85">별을 눌러 나를 닮은 캐릭터를 확인해 보세요 !</p>
        <button
          type="button"
          onClick={() => setStep("name")}
          aria-label="별 누르기"
          className="mx-auto mt-[19dvh] flex flex-col items-center"
        >
          <span className="relative">
            <span className="absolute inset-0 rounded-full bg-mint-200/30 blur-2xl" />
            <Image src="/images/mascot/orb-star.webp" alt="" width={120} height={120} priority className="relative w-[114px] animate-[float_2.4s_ease-in-out_infinite]" />
          </span>
          <Image src="/images/icons/hands.webp" alt="" width={92} height={40} className="-mt-1 w-[92px]" />
        </button>
      </main>
    );
  }

  if (step === "name") {
    const error = characterNameError(name);
    const ok = isCharacterName(name);
    return (
      <main className={`relative flex min-h-dvh flex-col overflow-hidden ${darkBg}`}>
        <h1 className="mt-24 text-center text-[20px] leading-[1.5] font-bold text-white">
          나와 함께 쑥쑥 자라날 캐릭터 !
          <br />
          어떤 닉네임을 붙여줄까요?
        </h1>
        <div className="mx-auto mt-16 w-[202px]">
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            aria-label="캐릭터 닉네임"
            aria-invalid={!!error}
            aria-describedby="name-help"
            autoFocus
            className={`h-[54px] w-full rounded-xl border-[1.5px] text-center text-[15px] font-bold text-white outline-none ${
              error ? "border-[#e46f6f] bg-[#3a3a3a]" : ok ? "border-mint-200 bg-[#1d4d44]" : "border-mint-200/80 bg-[#1d4d44]"
            }`}
          />
          <p id="name-help" className={`mt-2.5 text-center text-[12px] ${error ? "text-[#ff7c7c]" : "text-white/85"}`} aria-live="polite">
            {error ?? "2–8자 이내의 한글 또는 숫자"}
          </p>
        </div>
        <Image
          src="/images/mascot/on-rock.webp"
          alt=""
          width={393}
          height={490}
          priority
          className="pointer-events-none absolute bottom-[92px] left-1/2 w-[343px] max-w-none -translate-x-1/2"
        />
        <div className="relative mt-auto px-6 pb-10">
          <Button variant="night" disabled={!ok} onClick={onMeet}>
            캐릭터 만나러 가기
          </Button>
        </div>
      </main>
    );
  }

  if (step === "loading") {
    return (
      <main className={`relative flex min-h-dvh flex-col overflow-hidden ${darkBg}`} aria-busy="true">
        <Header tone="dark" />
        <div className="px-6 pt-6">
          <h1 className="text-[20px] leading-[1.5] font-bold text-white">
            두근두근,
            <br />
            <span className="text-logo">캐릭터</span>가 탄생하고 있어요 !
          </h1>
          <p className="mt-2 text-[13px] text-white/80">사주 에너지를 모아 새로운 친구를 깨우는 중이에요.</p>
        </div>
        <div className="absolute top-[40%] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full animate-[breathe_2s_ease-in-out_infinite]" style={{ background: "radial-gradient(circle, rgba(190,230,190,0.5) 0%, rgba(90,170,140,0.25) 45%, rgba(23,23,23,0) 72%)" }} />
        <Image src="/images/effects/star6.webp" alt="" width={70} height={70} className="absolute top-[46%] right-[28%] w-[70px] animate-[float_2s_ease-in-out_infinite]" />
        <Image src="/images/effects/burst.webp" alt="" width={110} height={110} className="absolute top-[58%] left-[28%] w-[110px] animate-[spin-slow_6s_linear_infinite]" />
      </main>
    );
  }

  const character = getState().character;
  const charName = character?.name ?? name;
  return (
    <main className={`relative flex min-h-dvh flex-col overflow-hidden ${darkBg}`}>
      <h1 className="mt-[120px] text-center text-[22px] font-bold text-white">{withSubject(callName(charName))} 태어났어요!</h1>
      <p className="mt-2 text-center text-[13px] text-white/80">나의 사주 에너지가 이 모습으로 깨어났어요.</p>
      <div className="relative mt-4 flex flex-1 items-start justify-center">
        {/* 위에서 내려오는 초록빛 */}
        <div className="absolute top-2 h-[440px] w-[230px] rounded-t-[120px] bg-gradient-to-b from-[#5fb8a2]/55 via-[#2f8a76]/30 to-transparent blur-xl" />
        <Image src="/images/effects/star6.webp" alt="" width={44} height={44} className="absolute top-[64px] right-[20%] w-10 animate-[float_2.6s_ease-in-out_infinite]" />
        <Image src="/images/effects/star4.webp" alt="" width={28} height={28} className="absolute top-[118px] right-[17%] w-6" />
        <Image src="/images/effects/burst.webp" alt="" width={70} height={70} className="absolute top-[250px] left-[18%] w-16" />
        <div className="relative mt-16 animate-[pop-in_.6s_ease-out]">
          {/* 등장 연출 뒤 1.3초에 인사 한 번 (4초), 끝나면 마지막 자세로 멈춤 */}
          <CharacterRive zodiac={character?.zodiac ?? born.zodiac} element={character?.element ?? born.element} greetDelay={1300} className="w-[200px]" />
        </div>
      </div>
      <div className="px-6 pb-10">
        <Button variant="night" onClick={() => router.replace("/home")}>
          홈으로 가기
        </Button>
      </div>
    </main>
  );
}
