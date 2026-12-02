import { parseMapChatContext } from "@/lib/mapChatContext";
import { NextResponse } from "next/server";
import { DAILY_LIMIT, fixedReply, generateReply, GREETING, kstDate, MAX_LEN, titleOf, type Crisis, type Turn } from "@/lib/server/chat";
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
  const mapContext = parseMapChatContext(body.mapContext);
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) return NextResponse.json({ message: "하고 싶은 말을 적어 줘." }, { status: 400 });
  if (content.length > MAX_LEN) return NextResponse.json({ message: `메시지는 ${MAX_LEN}자까지 보낼 수 있어요.` }, { status: 400 });
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : null;
  // 폴더 안에서 「새 대화」를 시작하면 그 폴더에 넣음
  let folderId: string | null = null;
  if (!sessionId && typeof body.folderId === "string") {
    const f = await supabase.from("chat_folders").select("id").eq("id", body.folderId).maybeSingle();
    folderId = f.data?.id ?? null;
  }

  // 하루 한도: 대화를 지워도 줄지 않는 chat_usage 로 셈 (답을 받을 때마다 count_chat 으로 1 올림)
  // ponytail: 확인과 올리기가 따로라 여러 대화에 동시에 보내면 몇 번 넘을 수 있음, 엄격해야 하면 rpc 하나로 합침
  const used = await supabase.from("chat_usage").select("count").eq("day", kstDate()).maybeSingle();
  if (used.error) return fail(used.error);
  if ((used.data?.count ?? 0) >= DAILY_LIMIT) return NextResponse.json({ message: "오늘은 여기까지 이야기할 수 있어요. 내일 또 만나자." }, { status: 429 });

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
      .insert({ title: titleOf(content), replying_at: now, folder_id: folderId })
      .select("id, title")
      .single();
    if (s.error) return fail(s.error);
    session = s.data;
    if (!mapContext) {
      const g = await supabase.from("chat_messages").insert({ session_id: session.id, sender: "bot", content: GREETING }).select(COLS).single();
      if (g.error) return fail(g.error, session.id, true);
      created.push(g.data);
    }
  }

  const me = await supabase.from("chat_messages").insert({ session_id: session.id, sender: "me", content }).select(COLS).single();
  if (me.error) return fail(me.error, session.id, !sessionId);
  created.push(me.data);

  // 직접 위기 표현·안전 확인 선택지는 AI 없이 고정 답변 (앞 캐릭터 말풍선의 단계를 봄)
  const prev = sessionId
    ? await supabase
        .from("chat_messages")
        .select("crisis")
        .eq("session_id", session.id)
        .eq("sender", "bot")
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle()
    : null;
  const fixed = fixedReply(content, (prev?.data?.crisis ?? null) as Crisis);
  let replies = fixed ? [fixed.reply] : [];
  let crisis: Crisis = fixed?.crisis ?? null;
  if (!fixed) {
    const [history, saju, character] = await Promise.all([
      supabase.from("chat_messages").select("sender, content").eq("session_id", session.id).order("id", { ascending: false }).limit(20),
      supabase.from("saju").select("result").eq("user_id", user.id).maybeSingle(),
      supabase.from("characters").select("name").eq("user_id", user.id).maybeSingle(),
    ]);
    if (history.error || !saju.data) return fail(history.error ?? "saju 없음", session.id, !sessionId, me.data.id);
    // 화면에서 온 풀이 맥락도 사용자 입력으로 취급한다. system 지시로 쓰지 않는다.
    const turns = (history.data as Turn[]).reverse();
    if (mapContext && turns.length) {
      const last = turns[turns.length - 1];
      turns[turns.length - 1] = {
        ...last,
        content: `사주맵에서 보고 있던 내용: ${mapContext.source}\n${mapContext.title}\n${mapContext.summary}\n\n질문: ${last.content}`,
      };
    }
    try {
      ({ replies, crisis } = await generateReply(
        {
          character: character.data?.name ?? "몽이",
          dayElement: saju.data.result.dayElement,
          elements: saju.data.result.elements,
          pillars: saju.data.result.pillars,
        },
        turns,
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

  await supabase.rpc("count_chat");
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
