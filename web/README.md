# SA:I 웹 앱

Next.js(App Router), TypeScript, Tailwind CSS, Supabase로 만든 웹 앱이다.

프로젝트 소개와 기능 설명, 실행에 필요한 설정은 [루트 README](../README.md)에 정리했다.

## 실행 방법

루트 README에 따라 설정을 마친 뒤 `web/`에서 아래 명령을 실행하면 된다.

```bash
npm ci
npm run dev
```

## 폴더 구조

```
web/
├─ src/
│  ├─ app/          화면(페이지) - 폴더 이름이 곧 주소
│  │  └─ api/       서버 API (Route Handler)
│  ├─ components/   여러 화면에서 같이 쓰는 UI
│  ├─ mocks/        실제 API 호출 코드와 고정 데이터 혼재
│  └─ lib/          Supabase와 공통 코드
├─ supabase/         데이터베이스 migration
├─ middleware.ts    로그인 세션 갱신
└─ public/          이미지, 아이콘
```

## 참고

- 디자인 색상은 `src/app/globals.css`의 `@theme`에 모아 둔다.
- 캐릭터는 일지의 동물(`zodiac`)과 일간의 오행(`element`)으로 정한다. 리소스 경로는 `src/lib/characterAssets.ts`에서 관리한다. [캐릭터 리소스 안내](docs/character-rive.md)를 참고한다.
- 인증은 Supabase Auth를 사용한다. 사주·캐릭터·부적·은하계·대화 기록은 서버 API를 통해 Supabase에 저장하고, 일부 화면 상태와 기기 설정은 브라우저에 저장한다.
- `src/mocks/`에는 실제 API 호출 코드와 고정 데이터가 섞여 있다. 인증 코드는 `src/lib/auth.ts`에서 관리한다.
- 사주 맵 응답 타입은 `src/lib/sajuMap.ts`, 실제 API 호출은 `src/mocks/sajuMap.ts`에 있다.
- 대화의 안전 확인 흐름은 `src/lib/server/chat.ts`, 함께 쓰는 단계 정의는 `src/lib/chatCrisis.ts`에서 관리한다.
- 환경변수 예시와 실행 설정은 [루트 README](../README.md#6-설치-및-실행)를 참고한다.

## 주요 화면 주소

| 주소 | 화면 |
|---|---|
| `/` | 시작 (SA:I → 마스코트 · 시작하기 → 로그인) |
| `/login/email`, `/login/email/find`, `/login/email/reset` | 로그인 · 비밀번호 찾기 · 새 비밀번호 |
| `/signup/email`, `/signup/email/verify` | 회원가입 · 이메일 인증 |
| `/saju`, `/saju/input` | 사주 정보 입력 (생년월일 · 시간 · 태어난 곳 · 성별 · 사주 경험) |
| `/summon` | 캐릭터 소환 |
| `/home` | 홈 |
| `/talisman` | 오늘의 부적 뽑기 · 공개 · 저장 |
| `/galaxy`, `/galaxy/memo` | 나의 은하계 (별자리 고르기 · 기록 모아보기) · 오늘의 조각 |
| `/chat`, `/chat/room`, `/chat/history` | 대화 · 대화방(자동 저장) · 대화 기록(폴더 · 검색) |
| `/saju-map`, `/saju-map/easy`, `/saju-map/table` | 사주 맵 보기 방식 고르기 · 쉬운 버전(4장) · 전통표(6장) |
| `/my/...` | 마이 (캐릭터 이름 수정 · 내 사주 정보 · 계정 · 비밀번호 변경 · 알림 · 의견 · 약관 · 탈퇴) |
