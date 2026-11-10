// 로그인·회원가입·비밀번호 임시 API
// 와이어프레임에 나온 예시 값으로 에러 화면을 확인할 수 있게 해 둠
// 백엔드 연동 시 이 함수들을 실제 API 호출로 교체

const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));

/** 틀린 인증번호 예시 (와이어프레임) */
export const WRONG_CODE = "123123";
/** 가입하지 않은 이메일 예시 - 비밀번호 찾기에서 이 주소를 넣으면 "가입하지 않은 이메일이에요." */
export const UNREGISTERED_EMAIL = "nobody@example.com";
/** 지금 쓰는 비밀번호 예시 - 비밀번호를 바꿀 때 이전·현재 비밀번호와 같은지 확인하는 데 씀 */
export const CURRENT_PASSWORD = "sai12345";

export type Result = { ok: true } | { ok: false; message: string };

export async function verifyCode(code: string): Promise<Result> {
  await wait();
  if (code === WRONG_CODE) {
    return { ok: false, message: "인증번호가 일치하지 않습니다. 다시 확인해 주세요." };
  }
  return { ok: true };
}

export async function sendEmailCode(): Promise<Result> {
  await wait();
  return { ok: true };
}

export async function loginWithEmail(): Promise<Result> {
  await wait();
  return { ok: true };
}

/** 비밀번호 찾기: 가입한 이메일로 인증번호 보내기 */
export async function sendResetCode(email: string): Promise<Result> {
  await wait();
  if (email.trim() === UNREGISTERED_EMAIL) return { ok: false, message: "가입하지 않은 이메일이에요." };
  return { ok: true };
}

/** 비밀번호 찾기 후 새 비밀번호 설정 */
export async function resetPassword(password: string): Promise<Result> {
  await wait();
  if (password === CURRENT_PASSWORD) return { ok: false, message: "이전 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요." };
  return { ok: true };
}

/** 마이 > 계정 > 비밀번호 변경 */
export async function changePassword(current: string, next: string): Promise<Result> {
  await wait();
  if (current !== CURRENT_PASSWORD) return { ok: false, message: "현재 비밀번호가 맞지 않아요. 다시 입력해 주세요." };
  if (next === current) return { ok: false, message: "현재 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요." };
  return { ok: true };
}
