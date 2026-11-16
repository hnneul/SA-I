"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import TextField from "@/components/TextField";
import { getState, setState } from "@/lib/store";
import { isNickname } from "@/lib/validate";

// F-18 프로필 수정 (15-A)
export default function ProfilePage() {
  const router = useRouter();
  const s = getState();
  const [nickname, setNickname] = useState(s.user?.nickname ?? "");

  const save = () => {
    setState((prev) => ({ user: prev.user ? { ...prev.user, nickname } : prev.user }));
    router.back();
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="프로필 수정" />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <div className="mx-auto mt-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-line bg-mint-50">
          {s.character && <CharacterImage zodiac={s.character.zodiac} element={s.character.element} size={96} avatar className="h-24 w-24" />}
        </div>
        <TextField
          className="mt-8"
          label="이름"
          value={nickname}
          onChange={(v) => setNickname(v.slice(0, 8))}
          error={nickname && !isNickname(nickname) ? "한글, 영문, 숫자로 8자까지 쓸 수 있어요." : undefined}
          hint="한글로 8자까지 쓸 수 있어요."
          right={<span className="ml-2 text-xs text-ink-muted tabular-nums">{nickname.length}/8</span>}
        />
        <div className="mt-auto pt-8">
          <Button disabled={!isNickname(nickname)} onClick={save}>
            저장하기
          </Button>
        </div>
      </div>
    </main>
  );
}
