import { NextResponse } from "next/server";
import { today } from "@/lib/server/saju";
import { talismanFor } from "@/lib/server/talisman";
import { createClient } from "@/lib/supabase/server";

// F-18 오늘의 부적. 하루 한 번(한국 자정 기준), 뽑은 결과는 daily_records 에 저장되고 그날은 바뀌지 않음

type Row = { date: string; iljin: string; talisman: string };

async function load() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 }) };
  const saju = await supabase.from("saju").select("result").eq("user_id", user.id).maybeSingle();
  if (saju.error) return { error: fail(saju.error) };
  if (!saju.data) return { error: NextResponse.json({ message: "사주 정보를 먼저 입력해 주세요." }, { status: 409 }) };
  return { supabase, user, dayPillar: saju.data.result.pillars.day as string };
}

const fail = (e?: unknown) => (console.error("talismans", e), NextResponse.json({ message: "부적을 불러오지 못했어요. 다시 불러와 주세요." }, { status: 500 }));

// 저장된 행 + 오행(나의 기운·오늘의 기운). 오행은 일진에서 다시 계산
const toBody = (row: Row, dayPillar: string) => {
  const { myElement, todayElement } = talismanFor(dayPillar, row.date);
  return { date: row.date, iljin: row.iljin, talisman: row.talisman, myElement, todayElement };
};

/** 오늘 뽑은 부적. 아직 안 뽑았으면 null */
export async function GET() {
  const ctx = await load();
  if (ctx.error) return ctx.error;
  const { data, error } = await ctx.supabase
    .from("daily_records")
    .select("date, iljin, talisman")
    .eq("user_id", ctx.user.id)
    .eq("date", today())
    .maybeSingle();
  if (error) return fail(error);
  return NextResponse.json(data ? toBody(data, ctx.dayPillar) : null);
}

/** 오늘의 부적 뽑기. 이미 뽑았으면 그 결과를 그대로 돌려줌 */
export async function POST() {
  const ctx = await load();
  if (ctx.error) return ctx.error;
  // 지난 부적으로 후보 중 하나를 고름 (열흘마다 같은 부적이 나오지 않게)
  const past = await ctx.supabase
    .from("daily_records")
    .select("talisman")
    .eq("user_id", ctx.user.id)
    .lt("date", today())
    .order("date", { ascending: false })
    .limit(30);
  if (past.error) return fail(past.error);
  const t = talismanFor(ctx.dayPillar, today(), past.data.map((r) => r.talisman));
  const { error } = await ctx.supabase
    .from("daily_records")
    .insert({ user_id: ctx.user.id, date: t.date, iljin: t.iljin, ten_god: t.tenGod, talisman: t.talisman });
  if (error && error.code !== "23505") return fail(error);
  if (!error) return NextResponse.json(toBody(t, ctx.dayPillar), { status: 201 });

  // 이미 있음 (다시 요청했거나 동시에 두 번 요청됨): 저장된 결과를 돌려줌
  const { data } = await ctx.supabase
    .from("daily_records")
    .select("date, iljin, talisman")
    .eq("user_id", ctx.user.id)
    .eq("date", t.date)
    .single();
  return data ? NextResponse.json(toBody(data, ctx.dayPillar)) : fail();
}
