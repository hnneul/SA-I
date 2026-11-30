import { redirect } from "next/navigation";
import ViewChooser from "@/components/saju-map/ViewChooser";
import { createClient } from "@/lib/supabase/server";

// F-11 사주 맵 입구: 전에 고른 보기 방식(profiles.saju_map_view)이 있으면 그 화면으로, 없으면 03-H
export default async function SajuMapPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    // 조회 실패(마이그레이션 전 포함)면 03-H를 보여 줌
    const { data } = await supabase.from("profiles").select("saju_map_view").eq("id", user.id).single();
    if (data?.saju_map_view) redirect(`/saju-map/${data.saju_map_view}`);
  }
  return <ViewChooser />;
}
