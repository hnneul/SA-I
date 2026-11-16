// 입력값 검사 규칙

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** 영문과 숫자를 섞어 8자 이상 */
export const isPassword = (v: string) => v.length >= 8 && /[a-zA-Z]/.test(v) && /\d/.test(v);

/** 이름: 한글 또는 영문 1~8자 */
export const isRealName = (v: string) => /^[가-힣a-zA-Z]{1,8}$/.test(v.trim());

export function realNameError(v: string): string | undefined {
  const t = v.trim();
  if (!t) return undefined;
  if (t.length > 8) return "이름은 8자 이하로 입력해 주세요.";
  if (!/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z]+$/.test(t)) return "이름은 한글 또는 영문으로 입력해 주세요.";
  return undefined;
}

/** 새 비밀번호 조건 3가지 (영문+숫자, 8자 이상, 이전/현재 비밀번호와 다르게) */
export function passwordRules(pw: string, old?: string) {
  return {
    mix: /[a-zA-Z]/.test(pw) && /\d/.test(pw),
    length: pw.length >= 8,
    different: !!pw && (old === undefined || pw !== old),
  };
}

export const onlyDigits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);

/** 캐릭터 닉네임: 2~8자 한글 또는 숫자 */
export const isCharacterName = (v: string) => /^[가-힣0-9]{2,8}$/.test(v);

/** 캐릭터 닉네임 오류 문구 (입력 중인 자음·모음은 글자로 봄) */
export function characterNameError(v: string): string | null {
  if (!v) return null;
  if (!/^[가-힣ㄱ-ㅎㅏ-ㅣ0-9]+$/.test(v)) return "한글 또는 숫자만 입력해 주세요.";
  if (v.length < 2) return "2글자 이상으로 작성해주세요";
  if (v.length > 8) return "8자 이하로 입력해 주세요.";
  return null;
}

/** 프로필 닉네임: 한글 8자까지 */
export const isNickname = (v: string) => /^[가-힣a-zA-Z0-9]{1,8}$/.test(v);
