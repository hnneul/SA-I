import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, progress")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    return NextResponse.json({ message: "프로필을 불러오지 못했어요." }, { status: 500 });
  }

  return NextResponse.json({
    name: profile.name ?? "",
    progress: profile.progress,
  });
}
