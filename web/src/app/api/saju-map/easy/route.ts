import { NextResponse } from "next/server";
import type { SajuResult } from "@/lib/server/saju";
import { easyTableAndEnergy } from "@/lib/server/sajuMap";
import { createClient } from "@/lib/supabase/server";

// 사주 맵 쉬운 버전. 지금은 ① 내 사주 표 · ② 내 사주 속 기운만 (③·④는 다음 단계)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase.from("saju").select("result").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ message: "사주 정보를 불러오지 못했어요." }, { status: 500 });
  if (!data?.result) return NextResponse.json({ message: "아직 사주 정보가 없어요." }, { status: 404 });

  return NextResponse.json(easyTableAndEnergy((data.result as SajuResult).pillars));
}
