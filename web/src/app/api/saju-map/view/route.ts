import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 03-H 사주 맵 보기 방식 저장: { view: "easy" | "table" } → profiles.saju_map_view
export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (body?.view !== "easy" && body?.view !== "table") return NextResponse.json({ message: "보기 방식을 확인해 주세요." }, { status: 400 });

  const { error } = await supabase.from("profiles").update({ saju_map_view: body.view }).eq("id", user.id);
  if (error) return NextResponse.json({ message: "보기 방식을 저장하지 못했어요." }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
