import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 페이지·API 요청마다 Supabase 세션을 확인하고, 만료된 토큰은 갱신해 쿠키에 다시 씀
// 화면의 로그인 표시(localStorage)와 상관없이, 실제 세션이 없으면 로그인 전 화면 밖으로 못 나감
// 탈퇴 완료(/my/withdraw/done)는 세션이 지워진 뒤 보는 화면이라 열어 둠
const PUBLIC = ["/", "/login", "/signup", "/my/withdraw/done"];
const isPublic = (path: string) => PUBLIC.some((p) => path === p || (p !== "/" && path.startsWith(`${p}/`)));

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublic(req.nextUrl.pathname)) {
    const to = req.nextUrl.clone();
    to.pathname = "/login/email";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return res;
}

export const config = {
  // 정적 파일(이미지·폰트·매니페스트 등)과 API는 건너뜀. API는 라우트마다 getUser()로 직접 확인함
  matcher: ["/((?!api/|_next/static|_next/image|.*\\.(?:png|jpg|jpeg|webp|svg|gif|ico|riv|woff2?|webmanifest|json)$).*)"],
};
