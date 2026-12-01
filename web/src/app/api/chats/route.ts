import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const COLS = "id, title, folder_id, updated_at";

// 전체 대화 기록 (최근 대화 순). ?q= 를 주면 제목·내용 검색 (07-B 04 · 제목·내용 검색), ?folder= 는 그 폴더 대화만
// ponytail: 페이지 없이 최근 100개, 기록이 많아지면 커서 페이지 추가
export async function GET(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const params = new URL(req.url).searchParams;
  const q = params.get("q")?.trim();
  const folder = params.get("folder"); // 폴더 안 대화 (07-B 11)
  let list = supabase.from("chat_sessions").select(COLS).eq("user_id", user.id).order("updated_at", { ascending: false }).limit(100);
  if (folder) {
    if (!/^[0-9a-f-]{36}$/i.test(folder)) return NextResponse.json([]);
    list = list.eq("folder_id", folder);
  }
  if (!q) {
    const { data, error } = await list;
    return error ? fail(error) : NextResponse.json(data);
  }

  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const hits = await supabase.from("chat_messages").select("session_id").ilike("content", pattern).limit(500); // RLS로 본인 것만
  if (hits.error) return fail(hits.error);
  const ids = [...new Set(hits.data.map((h) => h.session_id))];
  const [byTitle, byContent] = await Promise.all([
    supabase.from("chat_sessions").select(COLS).eq("user_id", user.id).ilike("title", pattern).limit(100),
    supabase.from("chat_sessions").select(COLS).eq("user_id", user.id).in("id", ids),
  ]);
  if (byTitle.error || byContent.error) return fail(byTitle.error ?? byContent.error);
  const merged = new Map([...byTitle.data, ...byContent.data].map((s) => [s.id, s]));
  return NextResponse.json([...merged.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at)));
}

const fail = (e: unknown) => (
  console.error("chats", e),
  NextResponse.json({ message: "대화 기록을 불러오지 못했어요." }, { status: 500 })
);
