"use client";

import Link from "next/link";
import { useEffect } from "react";
import Header from "@/components/Header";
import MenuRow, { MenuSection } from "@/components/my/MenuRow";
import { setState, useAppState } from "@/lib/store";

// F-18 계정 (15-C)
export default function AccountPage() {
  const { user } = useAppState();

  // 이메일·가입일은 서버 값으로 갱신 (예전 기기 저장값이 남아 있을 수 있음)
  useEffect(() => {
    fetch("/api/users/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => me && setState((s) => (s.user ? { user: { ...s.user, email: me.email, joinedAt: me.joinedAt } } : {})))
      .catch(() => {});
  }, []);

  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="계정" />
      <div className="px-6 pt-3 pb-8">
        <MenuSection title="로그인 정보">
          <MenuRow label="이메일" value={<span className="text-ink-muted">{user?.email}</span>} />
          <MenuRow label="로그인 방식" value="이메일" />
          <MenuRow label="비밀번호 변경" href="/my/account/password" />
        </MenuSection>
        <MenuSection title="가입 정보">
          <MenuRow label="가입일" value={user?.joinedAt} />
        </MenuSection>
        <Link href="/my/withdraw" className="mt-6 inline-flex h-11 items-center px-2 text-sm text-ink-sub">
          회원 탈퇴
        </Link>
      </div>
    </main>
  );
}
