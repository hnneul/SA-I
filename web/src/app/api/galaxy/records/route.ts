import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 기록 모아보기: 은하계에 저장한 날 전체, 최신 날짜부터 (달 구분 없이)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  // ponytail: 전체를 한 번에 내려줌. 기록이 수백 개를 넘으면 달 단위로 나눠 불러오기
  const { data, error } = await supabase
    .from("daily_records")
    .select("date, talisman, saved, moods, memo, memo_at")
    .eq("user_id", user.id)
    .eq("saved", true)
    .order("date", { ascending: false });
  if (error) {
    console.error("galaxy records", error);
    return NextResponse.json({ message: "기록을 불러오지 못했어요. 다시 불러와 주세요." }, { status: 500 });
  }
  return NextResponse.json(data);
}
