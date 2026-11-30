"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Button from "@/components/Button";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import { isUnder14 } from "@/lib/validate";
import { InfoIcon } from "@/components/icons";
import BirthFields, { fieldLabel, type BirthFieldsValue } from "@/components/saju/BirthFields";
import GenderChips, { ExperienceChips } from "@/components/saju/GenderChips";
import { getState, setState, submitSaju, type Gender, type SajuExperience } from "@/lib/store";

// F-18 내 사주 정보 (15-B) - ?edit=time 이면 태어난 시간 시트를 바로 엶 (사주 맵의 "태어난 시간 입력하기")
function MySaju() {
  const router = useRouter();
  const editTime = useSearchParams().get("edit") === "time";
  const saved = getState().saju;
  const [birth, setBirth] = useState<BirthFieldsValue>({
    date: saved,
    time: saved?.time ?? null,
    unknownTime: saved ? saved.time === null : false,
    place: saved?.place ?? null,
  });
  const [gender, setGender] = useState<Gender | null>(saved?.gender ?? null);
  const [experience, setExperience] = useState<SajuExperience | null>(saved?.experience ?? null);
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);

  const next =
    birth.date && gender && (birth.time || birth.unknownTime)
      ? {
          year: birth.date.year,
          month: birth.date.month,
          day: birth.date.day,
          calendar: birth.date.calendar,
          leapMonth: birth.date.leapMonth,
          time: birth.unknownTime ? null : birth.time,
          gender,
          place: birth.place,
          experience,
        }
      : null;
  // 칸마다 비교 (저장된 순서와 상관없이)
  const under14 = !!birth.date && isUnder14(birth.date);
  const changed = !under14 && !!next && (!saved || (Object.keys(next) as (keyof typeof next)[]).some((k) => (next[k] ?? null) !== (saved[k] ?? null)));

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="내 사주 정보" />
      <div className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <BirthFields
          value={birth}
          onChange={setBirth}
          openTimeOnStart={editTime}
          unknownTimeHint="시간을 넣으면 사주 맵의 비어 있는 장면이 채워져요"
          pickerTitles={{ date: "생년월일 바꾸기", place: "태어난 곳 바꾸기" }}
        />

        <span className={`${fieldLabel} mt-6`}>성별</span>
        <GenderChips value={gender} onChange={setGender} />

        <p className="mt-6 mb-2 text-[13px] text-ink">맞춤 풀이를 위해 사주 경험을 알려주세요.</p>
        <ExperienceChips value={experience} onChange={setExperience} />

        <div className="mt-6 flex gap-2 rounded-[12px] border border-line px-4 py-3">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-[12px] leading-5 text-ink-sub">
            정보를 바꾸면 사주를 다시 계산해요.
            <br />
            결과에 따라 사주 맵과 캐릭터가 달라질 수 있어요.
          </p>
        </div>

        <div className="mt-auto pt-8">
          {failed && (
            <p role="alert" className="mb-4 inline-block rounded-[10px] bg-[#fdeeee] px-3 py-2.5 text-[13px] text-error">
              결과를 불러오지 못했어요. 다시 시도해 주세요.
            </p>
          )}
          {under14 && (
            <p role="alert" className="mb-4 inline-block rounded-[10px] bg-[#fdeeee] px-3 py-2.5 text-[13px] text-error">
              SA:I는 만 14세 이상만 이용할 수 있어요.
            </p>
          )}
          <Button disabled={!changed} onClick={() => setConfirm(true)}>
            저장하기
          </Button>
        </div>
      </div>

      <Dialog
        open={confirm}
        title="사주 정보를 바꿀까요?"
        message={"사주를 다시 계산하면\n사주 맵과 캐릭터가 달라질 수 있어요.\n지난 대화 기록은 그대로 남아요."}
        cancelLabel="취소"
        confirmLabel="바꾸기"
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          if (!next) return;
          setConfirm(false);
          setFailed(false);
          try {
            // 다시 계산하면 캐릭터(일지 동물·일간 오행)도 새 결과로. 이름은 그대로
            const { character } = await submitSaju(next);
            setState((prev) => ({ character: prev.character && { ...prev.character, ...character } }));
            // 저장 후 들어온 화면으로 돌아감 (사주 맵에서 왔으면 사주 맵, 마이에서 왔으면 마이)
            router.back();
          } catch {
            setFailed(true);
          }
        }}
      />
    </main>
  );
}

export default function MySajuPage() {
  return (
    <Suspense>
      <MySaju />
    </Suspense>
  );
}
