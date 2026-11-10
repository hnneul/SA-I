# SA:I 프론트엔드

Next.js (App Router) + TypeScript + Tailwind CSS

## 실행 방법

```bash
cd frontend
npm install
npm run dev
```

## 폴더 구조

```
frontend/
├─ src/
│  ├─ app/          화면(페이지) - 폴더 이름이 곧 주소
│  ├─ components/   여러 화면에서 같이 쓰는 UI
│  ├─ mocks/        백엔드 연동 전 임시 데이터
│  └─ lib/          API 호출 등 공통 코드
└─ public/          이미지, 아이콘
```

## 참고

- 디자인 색상은 `src/app/globals.css`의 `@theme`에 모아 두었어요. (`bg-primary`, `text-logo` 처럼 사용)
- 캐릭터는 띠(`zodiac`) + 오행(`element`) 두 값으로 정해져요. 경로는 `src/lib/characterAssets.ts`에서 만들어요 (`/rive/fire/dog.riv`, `/images/characters/fire/dog.webp`). 자세한 건 `docs/character-rive.md` 참고.
- 지금은 사주·부적·운세·은하계 기록을 `src/mocks/`의 임시 데이터와 브라우저 저장소(localStorage)로 보여줘요. 백엔드가 생기면 `mocks/`의 함수만 API 호출로 바꾸면 돼요.
- 오늘의 부적 그림 16종은 `public/images/talisman/cards/`에 있어요.
- API 주소 같은 값은 `.env.local`에 적고, 절대 올리지 않기 (`.env.example` 참고)

## 주요 화면 주소

| 주소 | 화면 |
|---|---|
| `/` → `/onboarding` | 시작 · 이메일로 계속하기 |
| `/login/email`, `/login/email/find`, `/login/email/reset` | 로그인 · 비밀번호 찾기 · 새 비밀번호 |
| `/signup/email`, `/signup/email/verify` | 회원가입 · 이메일 인증 |
| `/saju`, `/saju/input` | 사주 정보 입력 (생년월일 · 시간 · 태어난 곳 · 성별 · 사주 경험) |
| `/summon` | 캐릭터 소환 |
| `/home` | 홈 |
| `/talisman`, `/talisman/past` | 오늘의 부적 뽑기 · 지난 부적 |
| `/fortune` | 오늘의 운세 (3장) |
| `/galaxy`, `/galaxy/day`, `/galaxy/memo` | 나의 은하계 · 그날의 기록 · 메모 |
| `/chat`, `/chat/room`, `/chat/saved` | 대화 · 대화방 · 저장한 대화 |
| `/saju-map`, `/saju-map/more` | 나의 사주 맵 (쉬운 버전) · 더 알아보기 |
| `/my/...` | 마이 (프로필 · 내 사주 정보 · 계정 · 비밀번호 변경 · 알림 · 의견 · 약관 · 탈퇴) |

## 화면 확인용 예시 값

- 비밀번호 찾기에서 `nobody@example.com` → "가입하지 않은 이메일이에요."
- 인증번호 `123123` → "인증번호가 일치하지 않습니다."
- 지금 비밀번호 예시는 `sai12345` (비밀번호 변경 · 새 비밀번호 화면에서 같은지 확인)
- 사주 맵 주소 뒤에 `?error=1` → 불러오기 실패 화면
