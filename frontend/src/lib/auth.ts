import { getState, setState } from "./store";

/** 로그인(가입) 완료 후 공통 처리 - 다음에 갈 화면 주소를 돌려줌 */
export function completeLogin(params: {
  method: "email";
  keepLogin: boolean;
  name?: string;
  email?: string;
}) {
  const prev = getState().user;
  const today = new Date();
  setState({
    loggedIn: true,
    keepLogin: params.keepLogin,
    loginMethod: params.method,
    user: {
      name: params.name ?? prev?.name ?? "",
      nickname: prev?.nickname ?? params.name ?? "",
      email: params.email ?? prev?.email ?? "",
      joinedAt:
        prev?.joinedAt ??
        `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`,
    },
  });
  // 화면 순서: 로그인·회원가입 → 사주 입력 → 캐릭터 소환 → 홈
  const s = getState();
  if (!s.saju) return "/saju";
  if (!s.character) return "/summon";
  return "/home";
}
