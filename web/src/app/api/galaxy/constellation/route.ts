import { NextResponse } from "next/server";
import { ZODIAC_LABEL, type Zodiac } from "@/lib/characters";
import { today } from "@/lib/server/saju";
import { createClient } from "@/lib/supabase/server";

// 이번 달 별자리 고르기 (피그마 09 · 별자리 선택). 달마다 한 번, 고른 뒤에는 바꾸지 않음
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { zodiac } = await req.json().catch(() => ({}));
  if (typeof zodiac !== "string" || !Object.hasOwn(ZODIAC_LABEL, zodiac)) return NextResponse.json({ message: "별자리를 골라 주세요." }, { status: 400 });

  const month = today().slice(0, 7);
  const { error } = await supabase.from("constellations").insert({ user_id: user.id, month, zodiac: zodiac as Zodiac });
  if (!error) return NextResponse.json({ month, zodiac }, { status: 201 });
  if (error.code !== "23505") {
    console.error("constellation", error);
    return NextResponse.json({ message: "별자리를 저장하지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  }

  // 이미 고름: 다시 요청했거나 다른 기기에서 먼저 고름
  const { data } = await supabase.from("constellations").select("zodiac").eq("user_id", user.id).eq("month", month).single();
  return data?.zodiac === zodiac
    ? NextResponse.json({ month, zodiac })
    : NextResponse.json({ message: "이번 달 별자리는 이미 골랐어요.", month, zodiac: data?.zodiac }, { status: 409 });
}
