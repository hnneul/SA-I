"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import TextField from "@/components/TextField";
import { getState, renameCharacter } from "@/lib/store";
import { characterNameError, isCharacterName } from "@/lib/validate";

// F-18 캐릭터 이름 수정 (15-A, Figma 11.20: 내 이름이 아니라 캐릭터 이름을 바꿈)
export default function ProfilePage() {
  const router = useRouter();
  const s = getState();
  const [name, setName] = useState(s.character?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const error = characterNameError(name) ?? (failed ? "이름을 바꾸지 못했어요. 다시 시도해 주세요." : null);

  const save = async () => {
    if (!isCharacterName(name) || saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await renameCharacter(name);
      router.back();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="캐릭터 이름 수정" />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <div className="mx-auto mt-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-line bg-mint-50">
          {s.character && <CharacterImage zodiac={s.character.zodiac} element={s.character.element} size={96} avatar className="h-24 w-24" />}
        </div>
        <TextField
          className="mt-8"
          label="캐릭터 이름"
          value={name}
          onChange={(v) => {
            setName(v.slice(0, 8));
            setFailed(false);
          }}
          error={error ?? undefined}
          hint="한글 또는 숫자로 8자까지 쓸 수 있어요."
          right={<span className="ml-2 text-xs text-ink-muted tabular-nums">{name.length}/8</span>}
        />
        <div className="mt-auto pt-8">
          <Button disabled={!isCharacterName(name) || saving} onClick={save}>
            저장하기
          </Button>
        </div>
      </div>
    </main>
  );
}
