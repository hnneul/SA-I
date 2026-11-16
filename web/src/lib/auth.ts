"use client";

import { getState, setState } from "./store";

type Progress = "signed_up" | "saju_done" | "character_done";

type MeResponse = {
  name: string;
  progress: Progress;
};

/** 로그인(가입) 완료 후 공통 처리 - 다음에 갈 화면 주소를 돌려줌 */
export async function completeLogin(params: {
  method: "email";
  keepLogin: boolean;
  name?: string;
  email?: string;
}) {
  const response = await fetch("/api/users/me", { cache: "no-store" });
  if (!response.ok) throw new Error("사용자 정보를 불러오지 못했어요.");
  const me = (await response.json()) as MeResponse;
  const prev = getState().user;
  const today = new Date();
  setState({
    loggedIn: true,
    keepLogin: params.keepLogin,
    loginMethod: params.method,
    user: {
      name: me.name || params.name || prev?.name || "",
      nickname: prev?.nickname || me.name || params.name || "",
      email: params.email ?? prev?.email ?? "",
      joinedAt:
        prev?.joinedAt ??
        `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`,
    },
  });
  if (me.progress === "signed_up") return "/saju";
  if (me.progress === "saju_done") return "/summon";
  return "/home";
}
