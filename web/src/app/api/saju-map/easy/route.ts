import { NextResponse } from "next/server";
import { today, type SajuInput, type SajuResult } from "@/lib/server/saju";
import { decadeOf, easyTableAndEnergy } from "@/lib/server/sajuMap";
import { createClient } from "@/lib/supabase/server";

// 사주 맵 쉬운 버전. 지금은 ① 내 사주 표 · ② 내 사주 속 기운 · ③ 대운 구간만 (③·④ AI 문구는 다음 단계)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase.from("saju").select("*").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ message: "사주 정보를 불러오지 못했어요." }, { status: 500 });
  if (!data?.result) return NextResponse.json({ message: "아직 사주 정보가 없어요." }, { status: 404 });

  const input: SajuInput = {
    year: data.birth_year,
    month: data.birth_month,
    day: data.birth_day,
    calendar: data.calendar,
    leapMonth: data.leap_month,
    time: data.birth_time?.slice(0, 5) ?? null, // DB는 "HH:MM:SS"
    birthPlace: data.birth_place,
    gender: data.gender,
  };
  return NextResponse.json({
    ...easyTableAndEnergy((data.result as SajuResult).pillars),
    decade: decadeOf(input, Number(today().slice(0, 4))),
  });
}
