import { NextResponse } from "next/server";
import { calculateSaju, parseSajuInput, type SajuInput } from "@/lib/server/saju";
import { createClient } from "@/lib/supabase/server";

// F-01 사주 정보 입력 및 계산: 입력 검사 → 계산 → saju 저장 → 진행 상태 "사주 입력 완료"
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => null);
  let input: SajuInput;
  try {
    input = parseSajuInput(body);
  } catch (e) {
    return NextResponse.json({ message: `입력값을 확인해 주세요. (${(e as Error).message})` }, { status: 400 });
  }
  const experience = body.experience === "new" || body.experience === "familiar" ? body.experience : null;

  const fail = () => NextResponse.json({ message: "결과를 불러오지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  let result;
  try {
    result = calculateSaju(input);
  } catch {
    return fail();
  }

  const { error } = await supabase.from("saju").upsert({
    user_id: user.id,
    birth_year: input.year,
    birth_month: input.month,
    birth_day: input.day,
    calendar: input.calendar,
    leap_month: input.leapMonth,
    birth_time: input.time,
    gender: input.gender,
    birth_place: input.birthPlace,
    experience,
    result,
    map: null, // 사주가 바뀌면 사주 맵 AI 문구도 다시 만듦
    updated_at: new Date().toISOString(),
  });
  if (error) return fail();

  // 15-B 사주를 고치면 캐릭터 띠·오행도 새 일주로 (이름은 유지, 아직 캐릭터가 없으면 바뀌는 행 없음)
  const { error: charError } = await supabase.from("characters").update(result.character).eq("user_id", user.id);
  if (charError) return fail();

  // 처음 입력할 때만 진행 상태를 올림 (캐릭터까지 만든 사람이 다시 계산해도 되돌리지 않음)
  await supabase.from("profiles").update({ progress: "saju_done" }).eq("id", user.id).eq("progress", "signed_up");

  return NextResponse.json(result);
}
