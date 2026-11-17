import { NextResponse } from "next/server";
import type { TenGod } from "manseryeok";
import { generateFortune } from "@/lib/server/fortune";
import { today } from "@/lib/server/saju";
import { talismanFor } from "@/lib/server/talisman";
import { createClient } from "@/lib/supabase/server";
import type { TalismanId } from "@/mocks/talisman";

// F-18 오늘의 운세 상세. 오늘의 부적을 뽑은 뒤에만, 사용자별 하루 1회 AI로 만들어 daily_records.fortune 에 저장
// 저장된 게 있으면 AI를 다시 부르지 않음 (크레딧 절약)
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
  const fail = () => NextResponse.json({ message: "운세를 불러오지 못했어요. 다시 불러와 주세요." }, { status: 500 });

  const date = today();
  const record = await supabase
    .from("daily_records")
    .select("ten_god, talisman, fortune")
    .eq("user_id", user.id)
    .eq("date", date)
    .maybeSingle();
  if (record.error) return fail();
  if (!record.data) return NextResponse.json({ message: "오늘의 부적을 먼저 뽑아 주세요." }, { status: 409 });
  if (record.data.fortune) return NextResponse.json(record.data.fortune);

  const [saju, character] = await Promise.all([
    supabase.from("saju").select("result").eq("user_id", user.id).single(),
    supabase.from("characters").select("name").eq("user_id", user.id).maybeSingle(),
  ]);
  if (saju.error) return fail();
  const { pillars, elements } = saju.data.result;
  const { myElement, todayElement } = talismanFor(pillars.day, date);

  let fortune;
  try {
    fortune = await generateFortune({
      tenGod: record.data.ten_god as TenGod,
      talisman: record.data.talisman as TalismanId,
      myElement,
      todayElement,
      elements,
      character: character.data?.name ?? "몽이",
    });
  } catch (e) {
    console.error("fortune", e);
    return fail();
  }

  // 동시에 두 번 만들어졌으면 먼저 저장된 것을 씀 (같은 날은 같은 운세)
  const saved = await supabase
    .from("daily_records")
    .update({ fortune })
    .eq("user_id", user.id)
    .eq("date", date)
    .is("fortune", null)
    .select("fortune");
  if (saved.error) return fail();
  if (saved.data.length) return NextResponse.json(fortune);
  const stored = await supabase.from("daily_records").select("fortune").eq("user_id", user.id).eq("date", date).single();
  return stored.data?.fortune ? NextResponse.json(stored.data.fortune) : fail();
}
