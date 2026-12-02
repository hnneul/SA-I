"use client";

import type { AuthError } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";
import { getState, setState } from "./store";

export type Result = { ok: true } | { ok: false; message: string; code?: string };

type CodeType = "signup" | "recovery";

function authMessage(error: AuthError, fallback: string) {
  switch (error.code) {
    case "email_not_confirmed":
      return "이메일 인증이 아직 안 됐어요.";
    case "invalid_credentials":
      return "이메일 또는 비밀번호가 맞지 않아요. 다시 확인해주세요.";
    case "user_already_exists":
      return "이미 가입된 이메일이에요.";
    case "over_email_send_rate_limit":
      return "인증번호는 60초 후에 다시 받을 수 있어요.";
    case "weak_password":
      return "영문과 숫자를 섞어 8자 이상 입력해 주세요.";
    case "same_password":
      return "이전 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요.";
    case "otp_expired":
      return "인증번호가 맞지 않아요. 다시 확인해 주세요.";
    default:
      return fallback;
  }
}

/** 가입 인증번호 발송. 첫 요청은 signUp, 재전송은 resend를 사용한다. */
export async function sendEmailCode(params: { email: string; name?: string; password?: string; marketing?: boolean }): Promise<Result> {
  const supabase = createClient();
  const email = params.email.trim();
  const { error } = params.password
    ? await supabase.auth.signUp({
        email,
        password: params.password,
        options: { data: { name: params.name?.trim() ?? "", marketing: !!params.marketing } },
      })
    : await supabase.auth.resend({ type: "signup", email });

  return error ? { ok: false, message: authMessage(error, "인증번호를 보내지 못했어요. 잠시 후 다시 시도해 주세요.") } : { ok: true };
}

export async function verifyCode(email: string, code: string, type: CodeType): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code,
    type,
  });

  return error ? { ok: false, message: authMessage(error, "인증번호가 맞지 않아요. 다시 확인해 주세요.") } : { ok: true };
}

/** 가입 때 계정 metadata에 적어 둔 이름·마케팅 동의를 profiles에 저장한다. */
export async function saveSignupProfile(): Promise<Result> {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { ok: false, message: "가입 정보를 저장하지 못했어요. 다시 로그인해 주세요." };
  }

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      name: String(user.user_metadata.name ?? "").trim(),
      terms_agreed_at: new Date().toISOString(),
      marketing_agreed: !!user.user_metadata.marketing,
    },
    { onConflict: "id" },
  );

  return error ? { ok: false, message: "가입 정보를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." } : { ok: true };
}

export async function loginWithEmail(email: string, password: string): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

  return error ? { ok: false, code: error.code, message: authMessage(error, "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.") } : { ok: true };
}

/** 가입 여부를 노출하지 않고 복구 인증번호를 보낸다. */
export async function sendResetCode(email: string): Promise<Result> {
  const supabase = createClient();
  const normalizedEmail = email.trim();
  // Supabase의 resend는 signup/email_change만 지원한다. recovery는 같은 메서드를 다시 호출한다.
  const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail);

  return error ? { ok: false, message: authMessage(error, "인증번호를 보내지 못했어요. 잠시 후 다시 시도해 주세요.") } : { ok: true };
}

/** 비밀번호 복구 인증 뒤 새 비밀번호 설정 + 다른 기기 로그아웃 */
export async function resetPassword(password: string): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { ok: false, message: authMessage(error, "비밀번호를 바꾸지 못했어요. 다시 시도해 주세요.") };
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
  return signOutError ? { ok: false, message: "비밀번호는 바뀌었지만 다른 기기에서 로그아웃하지 못했어요." } : { ok: true };
}

/** 마이 > 계정 > 비밀번호 변경 */
/** 마이 > 비밀번호 변경 1단계: 현재 비밀번호 확인 (같은 계정으로 다시 로그인해 봄) */
export async function verifyCurrentPassword(email: string, password: string): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return { ok: true };
  if (error.code === "invalid_credentials") return { ok: false, message: "현재 비밀번호가 맞지 않아요. 다시 입력해 주세요." };
  return { ok: false, message: authMessage(error, "비밀번호를 확인하지 못했어요. 다시 시도해 주세요.") };
}

export async function changePassword(current: string, next: string): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({
    password: next,
    current_password: current,
  });

  if (!error) return { ok: true };
  if (error.code === "invalid_credentials" || error.code === "invalid_password") {
    return { ok: false, message: "현재 비밀번호가 맞지 않아요. 다시 입력해 주세요." };
  }
  if (error.code === "same_password") {
    return { ok: false, message: "현재 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요." };
  }
  return { ok: false, message: authMessage(error, "비밀번호를 바꾸지 못했어요. 다시 시도해 주세요.") };
}

export async function logout(): Promise<Result> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  return error ? { ok: false, message: "로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요." } : { ok: true };
}

type Progress = "signed_up" | "saju_done" | "character_done";

type MeResponse = {
  name: string;
  progress: Progress;
  email: string;
  joinedAt: string;
  avatarUrl: string | null;
};

/** 로그인(가입) 완료 후 공통 처리 - 다음에 갈 화면 주소를 돌려줌 */
export async function completeLogin(params: { method: "email"; keepLogin: boolean; name?: string; email?: string }) {
  const response = await fetch("/api/users/me", { cache: "no-store" });
  if (!response.ok) throw new Error("사용자 정보를 불러오지 못했어요.");
  const me = (await response.json()) as MeResponse;
  const prev = getState().user;
  setState({
    loggedIn: true,
    keepLogin: params.keepLogin,
    loginMethod: params.method,
    user: {
      name: me.name || params.name || prev?.name || "",
      nickname: prev?.nickname || me.name || params.name || "",
      email: me.email,
      joinedAt: me.joinedAt,
      avatarUrl: me.avatarUrl,
    },
  });
  if (me.progress === "signed_up") return "/saju";
  // 다른 기기·브라우저에서도 이어서 쓸 수 있게 사주·캐릭터를 서버에서 불러옴
  const sajuRes = await fetch("/api/saju/me", { cache: "no-store" });
  if (!sajuRes.ok) throw new Error("사주 정보를 불러오지 못했어요.");
  const { result, birthPlace, ...saju } = await sajuRes.json();
  setState({ saju: { ...saju, place: birthPlace }, sajuResult: result, character: null });
  if (me.progress === "saju_done") return "/summon";

  const character = await fetch("/api/characters/me", { cache: "no-store" });
  if (!character.ok) throw new Error("캐릭터를 불러오지 못했어요.");
  setState({ character: await character.json() });
  return "/home";
}
