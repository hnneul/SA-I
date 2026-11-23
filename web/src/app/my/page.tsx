"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CharacterImage from "@/components/CharacterImage";
import Dialog from "@/components/Dialog";
import { ChevronRightIcon } from "@/components/icons";
import MenuRow, { MenuSection } from "@/components/my/MenuRow";
import TabBar from "@/components/TabBar";
import { callName, formatShortDate } from "@/lib/format";
import { setState, useAppState } from "@/lib/store";
import { DAY_ELEMENT_CARD } from "@/mocks/saju";
import { logout as logoutFromSupabase } from "@/mocks/auth";

// F-18 마이 (15)
export default function MyPage() {
  const router = useRouter();
  const { user, character, saju } = useAppState();
  const [logout, setLogout] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const sajuShort = saju ? `${formatShortDate(saju)} · ${saju.time ?? "시간 모름"}` : "입력 전";

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex-1 px-5 pb-6">
        <h1 className="pt-12 text-[24px] font-bold">마이</h1>

        <Link href="/my/profile" className="mt-5 flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-line bg-mint-50">
            {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={56} avatar className="h-14 w-14" />}
          </span>
          <span className="flex-1">
            <span className="block text-[17px] font-bold">{user?.nickname || user?.name || "이름 없음"}</span>
            {character && (
              <span className="mt-0.5 block text-xs text-ink-sub">
                {callName(character.name)} · {DAY_ELEMENT_CARD[character.element].title}
              </span>
            )}
          </span>
          <ChevronRightIcon className="h-5 w-5 text-ink-muted" />
        </Link>

        <MenuSection title="내 정보">
          <MenuRow label="내 사주 정보" value={sajuShort} href="/my/saju" />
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

        <button type="button" onClick={() => setLogout(true)} className="mt-6 py-2 text-[13px] text-ink-sub">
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
