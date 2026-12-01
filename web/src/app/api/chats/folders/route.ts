import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 챗 폴더 (피그마 07-B 10~13). 이름 바꾸기·삭제는 folders/[id]

async function auth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}
const unauthorized = () => NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
const fail = (e: unknown) => (console.error("chat folders", e), NextResponse.json({ message: "다시 시도해 주세요." }, { status: 500 }));

// 내 폴더 목록 (최근 사용순: 안의 대화가 마지막으로 바뀐 때, 빈 폴더는 만든 때) + 폴더별 대화 수
export async function GET() {
  const { supabase, user } = await auth();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("chat_folders")
    .select("id, name, created_at, chat_sessions(updated_at)")
    .eq("user_id", user.id);
  if (error) return fail(error);
  // ponytail: 폴더마다 대화 updated_at을 다 받아 JS에서 셈. 대화가 아주 많아지면 DB 뷰로
  const folders = data.map(({ chat_sessions, created_at, ...f }) => ({
    ...f,
    count: chat_sessions.length,
    used: chat_sessions.reduce((m, s) => (s.updated_at > m ? s.updated_at : m), created_at),
  }));
  folders.sort((a, b) => (a.used < b.used ? 1 : -1));
  return NextResponse.json(folders.map((f) => ({ id: f.id, name: f.name, count: f.count })));
}

// 새 폴더 만들기 { name } (1~20자)
export async function POST(req: Request) {
  const { supabase, user } = await auth();
  if (!user) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || [...name].length > 20) return NextResponse.json({ message: "폴더 이름은 1~20자로 적어 주세요." }, { status: 400 });

  const { data, error } = await supabase.from("chat_folders").insert({ name }).select("id, name").single();
  if (error) return fail(error);
  return NextResponse.json({ ...data, count: 0 }, { status: 201 });
}
