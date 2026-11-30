import { NextResponse } from "next/server";
import { characterOf } from "@/lib/server/saju";
import { createClient } from "@/lib/supabase/server";
import { isCharacterName } from "@/lib/validate";

// F-02 캐릭터 생성: 띠·오행은 저장된 사주로 서버가 정하고, 이름만 받음. 이미 있으면 기존 캐릭터 반환
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const fail = () => NextResponse.json({ message: "캐릭터를 만들지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  const existing = await supabase.from("characters").select("zodiac, element, name").eq("user_id", user.id).maybeSingle();
  if (existing.error) return fail();
  if (existing.data) return NextResponse.json(existing.data);

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!isCharacterName(name)) return NextResponse.json({ message: "이름은 2~8자 한글과 숫자로 지어 주세요." }, { status: 400 });

  const saju = await supabase.from("saju").select("result").eq("user_id", user.id).maybeSingle();
  if (saju.error) return fail();
  if (!saju.data) return NextResponse.json({ message: "사주 정보를 먼저 입력해 주세요." }, { status: 409 });
  const { pillars, dayElement } = saju.data.result;
  const character = { ...characterOf(pillars.day, dayElement), name };

  const { error } = await supabase.from("characters").insert({ user_id: user.id, ...character });
  if (error?.code === "23505") {
    // 동시에 두 번 요청된 경우: 먼저 저장된 캐릭터를 돌려줌
    const { data } = await supabase.from("characters").select("zodiac, element, name").eq("user_id", user.id).single();
    if (data) return NextResponse.json(data);
  }
  if (error) return fail();

  await supabase.from("profiles").update({ progress: "character_done" }).eq("id", user.id);
  return NextResponse.json(character, { status: 201 });
}
