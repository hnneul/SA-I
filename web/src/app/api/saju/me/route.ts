import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 저장된 사주 입력값과 계산 결과 (없으면 404)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase.from("saju").select("*").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ message: "사주 정보를 불러오지 못했어요." }, { status: 500 });
  if (!data) return NextResponse.json({ message: "아직 사주 정보가 없어요." }, { status: 404 });

  return NextResponse.json({
    year: data.birth_year,
    month: data.birth_month,
    day: data.birth_day,
    calendar: data.calendar,
    leapMonth: data.leap_month,
    time: data.birth_time?.slice(0, 5) ?? null, // DB는 "HH:MM:SS"
    birthPlace: data.birth_place,
    gender: data.gender,
    experience: data.experience,
    result: data.result,
  });
}
