"use client";

import { useEffect, useState, type ReactNode } from "react";

// 백엔드 연동 전에는 사용자 정보를 브라우저(localStorage)에 저장하므로,
// 서버 렌더링 결과와 달라지는 문제(hydration mismatch)를 피하려고 브라우저에서만 화면을 그림.
// 실제 API로 바꾸면 이 컴포넌트는 지워도 됨.
export default function ClientGate({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <>{children}</> : null;
}
