import { NextResponse } from "next/server";
import {
  CRISIS_REPLY,
  DAILY_LIMIT,
  generateReply,
  GREETING,
  isCrisis,
  kstMidnight,
  MAX_LEN,
  titleOf,
  type Crisis,
  type Turn,
} from "@/lib/server/chat";
import { createClient } from "@/lib/supabase/server";

const COLS = "id, sender, content, crisis, created_at";

// 메시지 보내기. sessionId 없으면 새 대화를 만들고(첫 대화 자동 저장), 있으면 이어서 이야기하기
// 응답: { session: { id, title }, messages: [새로 생긴 메시지들] } — 새 대화면 첫 인사부터
// 같은 대화에 답을 만드는 중이면 409 code: "replying", 하루 한도를 넘으면 429
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) return NextResponse.json({ message: "하고 싶은 말을 적어 줘." }, { status: 400 });
  if (content.length > MAX_LEN)
    return NextResponse.json({ message: `메시지는 ${MAX_LEN}자까지 보낼 수 있어요.` }, { status: 400 });
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : null;

  // 하루 한도 (RLS로 본인 메시지만 셈)
  const used = await supabase
    .from("chat_messages")
    .select("id", { count: "exact", head: true })
    .eq("sender", "me")
    .gte("created_at", kstMidnight());
  if (used.error) return fail(used.error);
  if ((used.count ?? 0) >= DAILY_LIMIT)
    return NextResponse.json({ message: "오늘은 여기까지 이야기할 수 있어요. 내일 또 만나자." }, { status: 429 });

  // 대화 잡기: 답을 만드는 중(1분 이내)이면 막음. 서버가 중간에 죽어도 1분 뒤엔 풀림
  const now = new Date().toISOString();
  let session: { id: string; title: string };
  const created: unknown[] = [];
  if (sessionId) {
    const lock = await supabase
      .from("chat_sessions")
      .update({ replying_at: now })
      .eq("id", sessionId)
      .or(`replying_at.is.null,replying_at.lt.${new Date(Date.now() - 60_000).toISOString()}`)
      .select("id, title")
      .maybeSingle();
    if (lock.error?.code === "22P02") return notFound(); // uuid 형식 아님
    if (lock.error) return fail(lock.error);
    if (!lock.data) {
      const exists = await supabase.from("chat_sessions").select("id").eq("id", sessionId).maybeSingle();
      if (!exists.data) return notFound();
      return NextResponse.json({ code: "replying", message: "답을 쓰고 있어요. 조금만 기다려 줘." }, { status: 409 });
    }
    session = lock.data;
  } else {
    const s = await supabase
      .from("chat_sessions")
      .insert({ title: titleOf(content), replying_at: now })
      .select("id, title")
      .single();
    if (s.error) return fail(s.error);
    session = s.data;
    const g = await supabase
      .from("chat_messages")
      .insert({ session_id: session.id, sender: "bot", content: GREETING })
      .select(COLS)
      .single();
    if (g.error) return fail(g.error, session.id, true);
    created.push(g.data);
  }

  const me = await supabase
    .from("chat_messages")
    .insert({ session_id: session.id, sender: "me", content })
    .select(COLS)
    .single();
  if (me.error) return fail(me.error, session.id, !sessionId);
  created.push(me.data);

  // 직접 위기 표현은 AI 없이 고정 답변 + 상담 기관 카드
  let replies = [CRISIS_REPLY];
  let crisis: Crisis = isCrisis(content) ? "self" : null;
  if (!crisis) {
    const [history, saju, character] = await Promise.all([
      supabase.from("chat_messages").select("sender, content").eq("session_id", session.id).order("id", { ascending: false }).limit(20),
      supabase.from("saju").select("result").eq("user_id", user.id).maybeSingle(),
      supabase.from("characters").select("name").eq("user_id", user.id).maybeSingle(),
    ]);
    if (history.error || !saju.data) return fail(history.error ?? "saju 없음", session.id, !sessionId, me.data.id);
    try {
      ({ replies, crisis } = await generateReply(
        {
          character: character.data?.name ?? "몽이",
          dayElement: saju.data.result.dayElement,
          elements: saju.data.result.elements,
        },
        (history.data as Turn[]).reverse(),
      ));
    } catch (e) {
      return fail(e, session.id, !sessionId, me.data.id);
    }
  }

  // 카드는 마지막 말풍선 아래
  const bot = await supabase
    .from("chat_messages")
    .insert(replies.map((r, i) => ({ session_id: session.id, sender: "bot", content: r, crisis: i === replies.length - 1 ? crisis : null })))
    .select(COLS)
    .order("id");
  if (bot.error) return fail(bot.error, session.id, !sessionId, me.data.id);

  await supabase.from("chat_sessions").update({ replying_at: null, updated_at: new Date().toISOString() }).eq("id", session.id);
  return NextResponse.json({ session, messages: [...created, ...bot.data] });
}

const notFound = () => NextResponse.json({ message: "대화를 찾을 수 없어요." }, { status: 404 });

// 실패하면 이번 요청 흔적을 지워서 다시 보내도 중복이 안 생기게 함: 새 대화면 대화째, 아니면 보낸 메시지만
async function fail(e: unknown, sessionId?: string, isNew?: boolean, meId?: number) {
  console.error("chat message", e);
  if (sessionId) {
    const supabase = await createClient();
    if (isNew) await supabase.from("chat_sessions").delete().eq("id", sessionId);
    else {
      if (meId) await supabase.from("chat_messages").delete().eq("id", meId);
      await supabase.from("chat_sessions").update({ replying_at: null }).eq("id", sessionId);
    }
  }
  return NextResponse.json({ message: "답을 받지 못했어요. 다시 보내 주세요." }, { status: 500 });
}
