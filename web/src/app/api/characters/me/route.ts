import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 내 캐릭터 { zodiac, element, name } (없으면 404)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase.from("characters").select("zodiac, element, name").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ message: "캐릭터를 불러오지 못했어요." }, { status: 500 });
  if (!data) return NextResponse.json({ message: "아직 캐릭터가 없어요." }, { status: 404 });
  return NextResponse.json(data);
}
