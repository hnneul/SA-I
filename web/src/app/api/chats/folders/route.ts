import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 챗 폴더 (피그마 07-B 10~13). 이름 바꾸기·삭제는 피그마에 없음

async function auth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}
const unauthorized = () => NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
const fail = (e: unknown) => (console.error("chat folders", e), NextResponse.json({ message: "다시 시도해 주세요." }, { status: 500 }));

// 내 폴더 목록 (만든 순) + 폴더별 대화 수
export async function GET() {
  const { supabase, user } = await auth();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("chat_folders")
    .select("id, name, chat_sessions(count)")
    .eq("user_id", user.id)
    .order("created_at");
  if (error) return fail(error);
  return NextResponse.json(data.map(({ chat_sessions, ...f }) => ({ ...f, count: chat_sessions[0]?.count ?? 0 })));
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
