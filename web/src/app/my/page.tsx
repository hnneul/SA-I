"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CharacterImage from "@/components/CharacterImage";
import Dialog from "@/components/Dialog";
import { ChevronRightIcon } from "@/components/icons";
import MenuRow, { MenuSection } from "@/components/my/MenuRow";
import TabBar from "@/components/TabBar";
import { callName } from "@/lib/format";
import { setState, useAppState } from "@/lib/store";
import { logout as logoutFromSupabase } from "@/mocks/auth";

// F-18 마이 (15)
export default function MyPage() {
  const router = useRouter();
  const { user, character } = useAppState();
  const [logout, setLogout] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  return (
    <main className="flex min-h-dvh flex-col">
      <h1 className="flex h-14 items-center pl-8 text-[22px] font-bold">마이</h1>
      <div className="flex-1 px-6 pt-2 pb-6">
        <Link href="/my/profile" className="flex items-center gap-4 py-2 pl-2">
          <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-line bg-white">
            {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={64} avatar className="h-16 w-16" />}
          </span>
          {/* 내 이름 + 오른쪽에 캐릭터 이름 (누르면 15-A 프로필 수정) */}
          <span className="min-w-0 flex-1 truncate text-lg font-bold">{user?.name || user?.nickname || "이름 없음"}</span>
          {character && <span className="text-sm text-ink-sub">{callName(character.name)}</span>}
          <ChevronRightIcon className="h-5 w-5 text-ink-muted" />
        </Link>

        <MenuSection title="내 정보">
          <MenuRow label="내 사주 정보" href="/my/saju" />
          <MenuRow label="계정" value="이메일 로그인" href="/my/account" />
        </MenuSection>
        <MenuSection title="앱 설정">
          <MenuRow label="알림" href="/my/notifications" />
        </MenuSection>
        <MenuSection title="도움">
          <MenuRow label="의견 보내기" href="/my/feedback" />
          <MenuRow label="약관 및 정책" href="/my/terms" />
          <MenuRow label="앱 버전" value="1.0.0" />
        </MenuSection>

        <button type="button" onClick={() => setLogout(true)} className="mt-6 flex h-11 items-center px-2 text-sm text-ink-sub">
          로그아웃
        </button>
      </div>
      <TabBar active="my" />

      <Dialog
        open={logout}
        title="로그아웃할까요?"
        message={logoutError || "다시 로그인하면\n내 사주와 대화를 그대로 볼 수 있어요."}
        cancelLabel="취소"
        confirmLabel="로그아웃"
        onCancel={() => {
          setLogout(false);
          setLogoutError("");
        }}
        onConfirm={async () => {
          const result = await logoutFromSupabase();
          if (!result.ok) {
            setLogoutError(result.message);
            return;
          }
          setState({ loggedIn: false });
          router.replace("/login/email");
        }}
      />
    </main>
  );
}
