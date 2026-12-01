import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isCharacterName } from "@/lib/validate";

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

// 15-A 캐릭터 이름 수정 { name } → { zodiac, element, name }
export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!isCharacterName(name)) return NextResponse.json({ message: "이름은 2~8자 한글과 숫자로 지어 주세요." }, { status: 400 });

  const { data, error } = await supabase.from("characters").update({ name }).eq("user_id", user.id).select("zodiac, element, name").maybeSingle();
  if (error) return NextResponse.json({ message: "이름을 바꾸지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  if (!data) return NextResponse.json({ message: "아직 캐릭터가 없어요." }, { status: 404 });
  return NextResponse.json(data);
}
