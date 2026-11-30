import { NextResponse } from "next/server";
import { today } from "@/lib/server/saju";
import { createClient } from "@/lib/supabase/server";

const MOODS = ["차분함", "기쁨", "설렘", "불안", "지침"];

// 오늘의 부적을 은하계에 저장 + 조각(기분·메모) 남기기
// body 없이 부르면 저장만, { mood?, memo? }를 넘기면 조각도 같이 저장 (null이면 지움)
// 이번 달 별자리를 고르기 전에는 저장 불가 → 409 code: "constellation_required"
export async function PATCH(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = { saved: true };
  if ("mood" in body) {
    if (body.mood !== null && !MOODS.includes(body.mood))
      return NextResponse.json({ message: "기분을 다시 골라 주세요." }, { status: 400 });
    patch.mood = body.mood;
  }
  if ("memo" in body) {
    if (body.memo !== null && typeof body.memo !== "string")
      return NextResponse.json({ message: "메모를 다시 입력해 주세요." }, { status: 400 });
    const memo = body.memo?.trim() || null;
    if (memo && memo.length > 100) return NextResponse.json({ message: "메모는 100자까지 쓸 수 있어요." }, { status: 400 });
    patch.memo = memo;
    patch.memo_at = memo ? new Date().toISOString() : null;
  }

  const date = today();
  const constellation = await supabase
    .from("constellations")
    .select("zodiac")
    .eq("user_id", user.id)
    .eq("month", date.slice(0, 7))
    .maybeSingle();
  if (constellation.error) return fail(constellation.error);
  if (!constellation.data)
    return NextResponse.json(
      { code: "constellation_required", message: "이번 달 별자리를 먼저 골라 주세요." },
      { status: 409 },
    );

  const { data, error } = await supabase
    .from("daily_records")
    .update(patch)
    .eq("user_id", user.id)
    .eq("date", date)
    .select("date, talisman, saved, mood, memo, memo_at")
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return NextResponse.json({ message: "오늘의 부적을 먼저 뽑아 주세요." }, { status: 409 });
  return NextResponse.json(data);
}

const fail = (e: unknown) => (
  console.error("galaxy today", e),
  NextResponse.json({ message: "저장하지 못했어요. 다시 시도해 주세요." }, { status: 500 })
);
