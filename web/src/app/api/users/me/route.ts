import { NextResponse } from "next/server";
import { AVATAR_BUCKET, avatarPathOf, avatarUrlOf } from "@/lib/server/avatar";
import { createClient } from "@/lib/supabase/server";
import { isUserName } from "@/lib/validate";

// 15-C 가입일은 한국 날짜 "YYYY.MM.DD"
const joinedAtOf = (iso: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date(iso)).replaceAll("-", ".");

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
  }

  const { data: profile, error } = await supabase.from("profiles").select("name, progress, avatar_updated_at").eq("id", user.id).single();

  if (error || !profile) {
    return NextResponse.json({ message: "프로필을 불러오지 못했어요." }, { status: 500 });
  }

  return NextResponse.json({
    name: profile.name ?? "",
    progress: profile.progress,
    email: user.email ?? "",
    joinedAt: joinedAtOf(user.created_at),
    avatarUrl: avatarUrlOf(profile.avatar_updated_at),
  });
}

// 15-A 내 이름 수정 { name } → { name } (한글·영문·숫자 1~8자)
export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!isUserName(name)) return NextResponse.json({ message: "이름은 한글·영문·숫자 1~8자로 입력해 주세요." }, { status: 400 });

  const { error } = await supabase.from("profiles").update({ name }).eq("id", user.id);
  if (error) return NextResponse.json({ message: "이름을 바꾸지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  return NextResponse.json({ name });
}

// 15-G 회원 탈퇴: auth.users를 지우면 모든 테이블이 cascade로 함께 지워짐. 사유는 저장하지 않음
export async function DELETE() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

  // 사진 파일은 cascade로 지워지지 않아서 먼저 지움 (없으면 그냥 넘어감)
  await supabase.storage.from(AVATAR_BUCKET).remove([avatarPathOf(user.id)]);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    // 계정은 남았는데 사진만 지워졌으니, 깨진 사진 대신 캐릭터 이미지가 보이게 사진 표시를 끔
    await supabase.from("profiles").update({ avatar_updated_at: null }).eq("id", user.id);
    return NextResponse.json({ message: "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }

  await supabase.auth.signOut();
  return new NextResponse(null, { status: 204 });
}
