"use client";

import Link from "next/link";
import Header from "@/components/Header";
import MenuRow, { MenuSection } from "@/components/my/MenuRow";
import { useAppState } from "@/lib/store";

// F-18 계정 (15-C)
export default function AccountPage() {
  const { user } = useAppState();

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="계정" />
      <div className="px-5">
        <MenuSection title="로그인 정보">
          <MenuRow label="이메일" value={user?.email} />
          <MenuRow label="로그인 방식" value="이메일" />
          <MenuRow label="비밀번호 변경" href="/my/account/password" />
        </MenuSection>
        <MenuSection title="가입 정보">
          <MenuRow label="가입일" value={user?.joinedAt} />
        </MenuSection>
        <Link href="/my/withdraw" className="mt-6 inline-block py-2 text-[13px] text-ink-sub">
          회원 탈퇴
        </Link>
      </div>
    </main>
  );
}
