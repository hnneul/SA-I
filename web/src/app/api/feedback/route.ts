import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TYPES = ["불편해요", "제안해요", "좋았어요"];

// 15-E 의견 보내기 { type, content, wantsReply }
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const type = body?.type;
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!TYPES.includes(type) || content.length < 1 || content.length > 1000) {
    return NextResponse.json({ message: "의견 유형과 내용(1000자 이하)을 확인해 주세요." }, { status: 400 });
  }

  const { error } = await supabase.from("feedback").insert({ type, content, wants_reply: body?.wantsReply !== false });
  if (error) return NextResponse.json({ message: "의견을 보내지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  return new NextResponse(null, { status: 201 });
}
