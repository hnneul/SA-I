import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 폴더 이름 바꾸기·삭제 (피그마 07-B 11 폴더 관리)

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
const notFound = () => NextResponse.json({ message: "폴더를 찾을 수 없어요." }, { status: 404 });
const fail = (e: unknown) => (console.error("chat folder", e), NextResponse.json({ message: "다시 시도해 주세요." }, { status: 500 }));

// 이름 바꾸기 { name } (1~20자)
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await auth();
  if (!user) return unauthorized();
  if (!UUID.test(id)) return notFound();

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || [...name].length > 20) return NextResponse.json({ message: "폴더 이름은 1~20자로 적어 주세요." }, { status: 400 });

  const { data, error } = await supabase.from("chat_folders").update({ name }).eq("id", id).select("id, name").maybeSingle();
  if (error) return fail(error);
  return data ? NextResponse.json(data) : notFound();
}

// 삭제. 안의 대화는 지우지 않고 폴더에서만 빠짐 (on delete set null)
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await auth();
  if (!user) return unauthorized();
  if (!UUID.test(id)) return notFound();

  const { data, error } = await supabase.from("chat_folders").delete().eq("id", id).select("id");
  if (error) return fail(error);
  return data.length ? new NextResponse(null, { status: 204 }) : notFound();
}
