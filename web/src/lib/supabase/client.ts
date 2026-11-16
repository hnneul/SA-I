import { createBrowserClient } from "@supabase/ssr";

// 브라우저(화면 컴포넌트)에서 쓰는 Supabase 접속
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
