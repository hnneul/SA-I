"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import TextField from "@/components/TextField";
import { getState, renameCharacter, renameUser } from "@/lib/store";
import { characterNameError, isCharacterName, isUserName, userNameError } from "@/lib/validate";

// F-18 프로필 수정 (15-A): 내 이름 + 캐릭터 이름. 바뀐 것만 저장
export default function ProfilePage() {
  const router = useRouter();
  const s = getState();
  const initialUser = s.user?.name ?? "";
  const initialChar = s.character?.name ?? "";
  const [userName, setUserName] = useState(initialUser);
  const [name, setName] = useState(initialChar);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const userChanged = userName.trim() !== initialUser;
  const charChanged = name !== initialChar;
  const valid = isUserName(userName) && (!s.character || isCharacterName(name)) && (userChanged || charChanged);
  const error = characterNameError(name);

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    setFailed(false);
    try {
      if (userChanged) await renameUser(userName.trim());
      if (charChanged) await renameCharacter(name);
      router.back();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="프로필 수정" />
      <div className="flex flex-1 flex-col px-6 pt-3 pb-8">
        <div className="mx-auto my-2 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-line bg-white">
          {s.character && <CharacterImage zodiac={s.character.zodiac} element={s.character.element} size={96} avatar className="h-24 w-24" />}
        </div>
        <TextField
          lg
          className="mt-6"
          label="내 이름"
          value={userName}
          onChange={(v) => {
            setUserName(v.slice(0, 8));
            setFailed(false);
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
              setFailed(false);
            }}
            error={error ?? undefined}
            hint="한글 또는 숫자로 2~8자까지 쓸 수 있어요."
            right={<span className="ml-2 text-sm text-ink-muted tabular-nums">{name.length}/8</span>}
          />
        )}
        <div className="mt-auto pt-8">
          {failed && <p className="mb-3 text-center text-[13px] text-error">저장하지 못했어요. 다시 시도해 주세요.</p>}
          <Button disabled={!valid || saving} onClick={save}>
            저장하기
          </Button>
        </div>
      </div>
    </main>
  );
}
