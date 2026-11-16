import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(Route Handler, 서버 컴포넌트)에서 쓰는 Supabase 접속
// 로그인한 사용자는 브라우저 쿠키로 알아냄
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // 서버 컴포넌트에서는 쿠키를 쓸 수 없음 (세션 갱신은 Route Handler에서 처리)
          }
        },
      },
    },
  );
}
