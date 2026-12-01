import { NextResponse } from "next/server";
import { AVATAR_BUCKET as BUCKET, avatarPathOf as pathOf, avatarUrlOf } from "@/lib/server/avatar";
import { createClient } from "@/lib/supabase/server";

// 15-A 프로필 사진. 비공개 버킷이라 이 주소로만 내려받음 (로그인 쿠키로 본인 확인)
const MAX_BYTES = 2 * 1024 * 1024;

async function me() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

const unauthorized = () => NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });

// 사진 보기. 주소에 ?v=버전 이 붙어 있어 바뀌기 전까지는 브라우저 캐시를 씀
export async function GET() {
  const { supabase, user } = await me();
  if (!user) return unauthorized();
  const { data, error } = await supabase.storage.from(BUCKET).download(pathOf(user.id));
  if (error || !data) return new NextResponse(null, { status: 404 });
  return new NextResponse(data, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" },
  });
}

// 사진 올리기: FormData { file: 잘라 낸 JPEG } → { avatarUrl }
export async function POST(request: Request) {
  const { supabase, user } = await me();
  if (!user) return unauthorized();

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof Blob) || file.type !== "image/jpeg" || file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ message: "사진 파일이 올바르지 않아요." }, { status: 400 });
  }

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(pathOf(user.id), file, { contentType: "image/jpeg", upsert: true });
  if (uploadError) return NextResponse.json({ message: "사진을 올리지 못했어요." }, { status: 500 });

  const now = new Date().toISOString();
  const { error } = await supabase.from("profiles").update({ avatar_updated_at: now }).eq("id", user.id);
  if (error) return NextResponse.json({ message: "사진을 올리지 못했어요." }, { status: 500 });
  return NextResponse.json({ avatarUrl: avatarUrlOf(now) });
}

// 캐릭터 이미지로 되돌리기 (15-A3)
export async function DELETE() {
  const { supabase, user } = await me();
  if (!user) return unauthorized();
  const { error } = await supabase.from("profiles").update({ avatar_updated_at: null }).eq("id", user.id);
  if (error) return NextResponse.json({ message: "사진을 지우지 못했어요." }, { status: 500 });
  await supabase.storage.from(BUCKET).remove([pathOf(user.id)]);
  return new NextResponse(null, { status: 204 });
}

