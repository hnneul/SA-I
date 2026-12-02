import { NextResponse } from "next/server";
import { sajuInputOf, type SajuResult } from "@/lib/server/saju";
import { traditionalMapOf } from "@/lib/server/sajuTable";
import { traditionalReadingOf } from "@/lib/server/sajuMapReading";
import { createClient } from "@/lib/supabase/server";

// F-11 사주 맵 전통표 03-K~O. AI 없이 열 때마다 계산 (저장 안 함)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase.from("saju").select("*").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ message: "사주 정보를 불러오지 못했어요." }, { status: 500 });
  if (!data?.result) return NextResponse.json({ message: "아직 사주 정보가 없어요." }, { status: 404 });

  const map = traditionalMapOf(sajuInputOf(data), (data.result as SajuResult).pillars, new Date());
  return NextResponse.json({ ...map, reading: traditionalReadingOf(map) });
}
