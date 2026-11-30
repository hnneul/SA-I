import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f-]{36}$/i;

async function auth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}
const unauthorized = () => NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
const notFound = () => NextResponse.json({ message: "대화를 찾을 수 없어요." }, { status: 404 });
const fail = (e: unknown) => (console.error("chat", e), NextResponse.json({ message: "다시 시도해 주세요." }, { status: 500 }));

// 대화 하나 열기 (이어서 이야기하기)
export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await auth();
  if (!user) return unauthorized();
  if (!UUID.test(id)) return notFound();

  const s = await supabase.from("chat_sessions").select("id, title, folder_id, updated_at").eq("id", id).maybeSingle();
  if (s.error) return fail(s.error);
  if (!s.data) return notFound();
  const m = await supabase.from("chat_messages").select("id, sender, content, crisis, created_at").eq("session_id", id).order("id");
  if (m.error) return fail(m.error);
  return NextResponse.json({ ...s.data, messages: m.data });
}

// 이름 바꾸기 { title }
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await auth();
  if (!user) return unauthorized();
  if (!UUID.test(id)) return notFound();

  const body = await req.json().catch(() => ({}));
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title || title.length > 30)
    return NextResponse.json({ message: "대화 이름은 1~30자로 적어 주세요." }, { status: 400 });

  const { data, error } = await supabase
    .from("chat_sessions")
    .update({ title })
    .eq("id", id)
    .select("id, title, folder_id, updated_at")
    .maybeSingle();
  if (error) return fail(error);
  return data ? NextResponse.json(data) : notFound();
}

// 삭제 (메시지는 cascade로 같이 지워짐, 되돌릴 수 없음)
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await auth();
  if (!user) return unauthorized();
  if (!UUID.test(id)) return notFound();

  const { data, error } = await supabase.from("chat_sessions").delete().eq("id", id).select("id");
  if (error) return fail(error);
  return data.length ? new NextResponse(null, { status: 204 }) : notFound();
}
