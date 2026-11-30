import { NextResponse } from "next/server";
import { today, type SajuInput, type SajuResult } from "@/lib/server/saju";
import { easyMapOf } from "@/lib/server/sajuMap";
import { generateMapText, withText, type MapText } from "@/lib/server/sajuMapAi";
import { createClient } from "@/lib/supabase/server";

// F-11 사주 맵 쉬운 버전. ①·② 템플릿·③ 간지는 열 때마다 계산, ③·④ 문구는 양력 달마다 AI 1번 → saju.map {month, text}
// AI가 실패하면 템플릿 문구로 보여 주고 저장하지 않음 (다음에 열 때 다시 시도)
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
  const date = today();
  const month = date.slice(0, 7);
  const { map, hints } = easyMapOf(input, (data.result as SajuResult).pillars, date);

  const saved = data.map as { month: string; text: MapText } | null;
  if (saved?.month === month) return NextResponse.json(withText(map, saved.text));

  let text: MapText;
  try {
    text = await generateMapText(hints);
  } catch (e) {
    console.error("saju-map", e);
    return NextResponse.json(map);
  }
  // ponytail: 동시에 두 번 열면 둘 다 AI를 부르고 나중 것이 남음 (그 달 한 번뿐이라 조건부 저장은 생략)
  const { error: saveError } = await supabase.from("saju").update({ map: { month, text } }).eq("user_id", user.id);
  if (saveError) console.error("saju-map save", saveError);
  return NextResponse.json(withText(map, text));
}
