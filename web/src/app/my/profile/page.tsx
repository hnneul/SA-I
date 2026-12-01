"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BottomSheet from "@/components/BottomSheet";
import Button from "@/components/Button";
import Dialog from "@/components/Dialog";
import Header from "@/components/Header";
import PhotoCropper from "@/components/PhotoCropper";
import ProfileAvatar from "@/components/ProfileAvatar";
import TextField from "@/components/TextField";
import { getState, renameCharacter, renameUser, setAvatar } from "@/lib/store";
import { characterNameError, isCharacterName, isUserName, userNameError } from "@/lib/validate";

// F-18 프로필 수정 (15-A): 프로필 사진 + 내 이름 + 캐릭터 이름. 바뀐 것만 저장
// 사진: 카메라 → 시트(15-A1) → 앨범에서 고르기 → 영역 맞추기(15-A2) / 캐릭터로 되돌리기(15-A3) · 올리기 실패(15-A4)
export default function ProfilePage() {
  const router = useRouter();
  const s = getState();
  const initialUser = s.user?.name ?? "";
  const initialChar = s.character?.name ?? "";
  const [userName, setUserName] = useState(initialUser);
  const [name, setName] = useState(initialChar);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<"photo" | "save" | null>(null);
  const initialPhoto = s.user?.avatarUrl ?? null;
  // 새로 고른 사진(Blob) · null = 캐릭터로 되돌림 · undefined = 그대로
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null | undefined>(undefined);
  const [sheet, setSheet] = useState(false);
  const [revert, setRevert] = useState(false);
  const [cropping, setCropping] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const shownPhoto = photo === undefined ? initialPhoto : (photo?.url ?? null);
  const photoChanged = photo !== undefined && !(photo === null && !initialPhoto);
  const userChanged = userName.trim() !== initialUser;
  const charChanged = name !== initialChar;
  const valid = isUserName(userName) && (!s.character || isCharacterName(name)) && (userChanged || charChanged || photoChanged);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);
  const error = characterNameError(name);

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    setFailed(null);
    let step: "photo" | "save" = "photo";
    try {
      if (photoChanged) await setAvatar(photo?.blob ?? null);
      step = "save";
      if (userChanged) await renameUser(userName.trim());
      if (charChanged) await renameCharacter(name);
      router.back();
    } catch {
      setFailed(step);
      setSaving(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="프로필 수정" />
      <div className="flex flex-1 flex-col px-6 pt-3 pb-8">
        <button type="button" aria-label="프로필 사진 바꾸기" onClick={() => setSheet(true)} className="relative mx-auto my-2">
          <ProfileAvatar photo={shownPhoto} character={s.character} size={96} />
          <span className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/camera.svg" alt="" width={18} height={18} />
          </span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) setCropping(file);
          }}
        />
        <TextField
          lg
          className="mt-6"
          label="내 이름"
          value={userName}
          onChange={(v) => {
            setUserName(v.slice(0, 8));
            setFailed(null);
          }}
          error={userNameError(userName)}
          hint="한글·영문·숫자로 8자까지 쓸 수 있어요."
          right={<span className="ml-2 text-sm text-ink-muted tabular-nums">{userName.length}/8</span>}
        />
        {s.character && (
          <TextField
            lg
            className="mt-6"
            label="캐릭터 이름"
            value={name}
            onChange={(v) => {
              setName(v.slice(0, 8));
              setFailed(null);
            }}
            error={error ?? undefined}
            hint="한글 또는 숫자로 2~8자까지 쓸 수 있어요."
            right={<span className="ml-2 text-sm text-ink-muted tabular-nums">{name.length}/8</span>}
          />
        )}
        <div className="mt-auto pt-8">
          {failed && (
            <p role="alert" className="mb-3 text-center text-sm font-medium text-[#b8261f]">
              {failed === "photo" ? "사진을 올리지 못했어요." : "저장하지 못했어요."} 다시 시도해 주세요.
            </p>
          )}
          <Button disabled={!valid || saving} onClick={save}>
            {failed ? "다시 시도하기" : "저장하기"}
          </Button>
        </div>
      </div>

      {/* 15-A1 프로필 사진 시트 */}
      <BottomSheet open={sheet} onClose={() => setSheet(false)}>
        <div className="flex flex-col gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setSheet(false);
                fileInput.current?.click();
              }}
              className="flex h-14 w-full items-center px-2 text-base text-ink"
            >
              앨범에서 사진 고르기
            </button>
            <button
              type="button"
              disabled={!shownPhoto}
              onClick={() => {
                setSheet(false);
                setRevert(true);
              }}
              className="flex h-14 w-full items-center px-2 text-base text-ink disabled:text-ink-muted"
            >
              캐릭터 이미지로 되돌리기
            </button>
          </div>
          <button type="button" onClick={() => setSheet(false)} className="h-11 w-full rounded-[20px] border border-line text-[19px] font-bold">
            취소
          </button>
        </div>
      </BottomSheet>

      {/* 15-A3 되돌리기 확인 */}
      <Dialog
        open={revert}
        title="캐릭터 이미지로 되돌릴까요?"
        message={"지금 사진은 지워지고\n내 사주 캐릭터가 다시 보여요."}
        cancelLabel="취소"
        confirmLabel="되돌리기"
        onCancel={() => setRevert(false)}
        onConfirm={() => {
          setRevert(false);
          setPhoto(null);
          setFailed(null);
        }}
      />

      {/* 15-A2 사진 영역 맞추기 */}
      {cropping && (
        <PhotoCropper
          file={cropping}
          onCancel={() => setCropping(null)}
          onDone={(blob) => {
            setCropping(null);
            setPhoto({ blob, url: URL.createObjectURL(blob) });
            setFailed(null);
          }}
        />
      )}
    </main>
  );
}
