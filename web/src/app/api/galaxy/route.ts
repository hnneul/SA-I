import { NextResponse } from "next/server";
import { today } from "@/lib/server/saju";
import { createClient } from "@/lib/supabase/server";

// 은하계 월별 조회: 그 달 별자리 + 날짜별 기록. 별 상태(희미한 점·빛나는 별)는 화면이 saved·memo로 정함
// ?month=YYYY-MM, 없으면 이번 달 (한국 시간)
export async function GET(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const month = new URL(req.url).searchParams.get("month") ?? today().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    return NextResponse.json({ message: "month는 YYYY-MM 형식이에요." }, { status: 400 });

  const [y, m] = month.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const [constellation, days] = await Promise.all([
    supabase.from("constellations").select("zodiac").eq("user_id", user.id).eq("month", month).maybeSingle(),
    supabase
      .from("daily_records")
      .select("date, talisman, saved, moods, memo, memo_at")
      .eq("user_id", user.id)
      .gte("date", `${month}-01`)
      .lt("date", `${next}-01`)
      .order("date"),
  ]);
  if (constellation.error || days.error) {
    console.error("galaxy", constellation.error ?? days.error);
    return NextResponse.json({ message: "은하계를 불러오지 못했어요. 다시 불러와 주세요." }, { status: 500 });
  }
  return NextResponse.json({ userId: user.id, month, constellation: constellation.data?.zodiac ?? null, days: days.data });
}
