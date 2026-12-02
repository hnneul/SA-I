# SA:I

<p align="center">
  <img src="web/public/images/mascot/ring.webp" width="200" alt="SA:I 캐릭터" />
</p>

사주로 만든 나만의 캐릭터와 대화하고, 하루를 기록하는 웹 서비스이다.

생년월일과 태어난 시간·장소를 입력하면 사주를 계산해 캐릭터를 만든다. 사주 맵에서 풀이를 읽다가 궁금한 점이나 고민은 캐릭터에게 묻는다. 매일 부적을 받고 기분과 메모를 남기면 나의 은하계에 기록이 쌓인다.

배포 주소: https://sa-i-app.vercel.app (휴대폰에서 보는 방법은 [휴대폰에서 보기 (PWA)](#휴대폰에서-보기-pwa) 참고)


## 1. 기획 배경

### 만들게 된 이유

사주를 봐도 낯선 용어 때문에 무슨 뜻인지 알기 어려울 때가 있다. 풀이를 읽고 나면 "그래서 내 고민은 어떻게 하면 좋을까?"라는 질문이 남기도 한다. SA:I는 사주를 쉽게 읽고, 남은 궁금증은 캐릭터에게 이어서 묻도록 만든 서비스이다.

- 사주에 나오는 한자와 전문 용어를 쉽게 이해하고 싶은 사람
- 풀이를 읽은 뒤 자신의 고민에 대해 더 물어보고 싶은 사람
- 하루의 기분과 짧은 메모를 남기고 다시 보고 싶은 사람

### 참고한 자료

| 내용 | 자료와 출처 | 반영한 기능 |
| --- | --- | --- |
| 앱을 쓰기 어렵다는 리뷰 | 발표자료 7페이지의 점신 Google Play 리뷰(2026.11.07) | 쉬운 사주 보기와 기능별 화면 구성 |
| 지난 결과를 저장하고 싶다는 리뷰 | 발표자료 7페이지의 포스텔러 Google Play 리뷰(2026.09.12, 타로 결과 저장에 관한 의견) | 부적·대화·하루 기록 저장과 다시 보기 |
| 사주 기반 AI 대화로 고민을 물어본 사례 | 한국일보(2026.04.21)는 24세 취업준비생이 인턴 지원을 고민하며 제미나이에 사주 기반 조언을 구한 사례를 보도했다. [기사 원문](https://www.hankookilbo.com/news/article/A2026041410340000674) · 발표자료 8페이지 | 사주 정보와 이전 대화를 참고하는 캐릭터 대화 |
| 결과를 읽고 용어 설명을 찾아본 사례 | 데일리안(2026.11.26)은 포스텔러 측 자료를 인용해, 만세력 웹사이트에서 결과를 본 이용자의 약 30%가 용어 설명 기능을 사용했다고 보도했다. [기사 원문](https://www.dailian.co.kr/news/view/1719758) · 발표자료 9페이지 | 쉬운 설명을 담은 사주 맵과 전통표 |

이 자료를 바탕으로 풀이를 쉽게 쓰고, 추가 질문과 기록 저장 기능을 넣었다. 실제로 쓰기 편한지는 [사용자 테스트](#사용자-테스트)로 확인한다.

## 2. 서비스 특징

풀이 읽기, 캐릭터에게 묻기, 하루 기록이 한 앱 안에서 이어진다.

| 이런 점이 궁금하다면 | SA:I에서는 |
| --- | --- |
| 사주에 나온 말이 무슨 뜻일까? | 사주 맵이 그림과 쉬운 설명으로 풀어 주고, 전통표로도 바꿔 보여 준다 |
| 내 고민에 대해서도 더 물어볼 수 있을까? | 캐릭터가 내 사주 정보와 이전 대화를 참고해 답한다 |
| 지난번 풀이와 기록은 어디서 볼까? | 저장한 부적·대화·기분·메모를 다시 보여 준다 |

캐릭터의 동물은 사주의 일지로, 오행은 일간으로 정한다.

<p align="center">
  <img src="web/docs/screenshots/fire-dog.gif" width="200" alt="불 기운의 개 캐릭터" />
  <img src="web/docs/screenshots/wood-dragon.gif" width="200" alt="나무 기운의 용 캐릭터" />
</p>

하루의 기록을 남길 때마다 나의 은하계에서 고른 별자리가 조금씩 채워진다.

사주 계산과 부적 선정은 서버 코드에서 처리한다. AI는 계산 결과를 쉽게 설명하고 대화에 답하는 데 사용한다.

## 3. 주요 기능

**처음 시작할 때:** 이메일 가입·인증 → 사주 정보 입력 → 캐릭터 소환 → 홈

생년월일과 태어난 시간·장소를 입력하면 사주에 맞는 캐릭터가 나온다. 양력·음력(윤달 포함)을 모두 받고, 태어난 시간을 모르면 「모름」을 고른다.

<p align="center">
  <img src="web/docs/screenshots/start-signup.png" width="180" alt="이메일 가입" />
  <img src="web/docs/screenshots/start-saju.png" width="180" alt="사주 정보 입력" />
  <img src="web/docs/screenshots/start-summon.png" width="180" alt="캐릭터 소환" />
  <img src="web/docs/screenshots/home.png" width="180" alt="홈" />
</p>

### ① 사주 맵 - 내 사주 이해하기

사주에 나오는 한자와 용어를 그림과 쉬운 설명으로 풀어 보여 준다. 익숙한 사람은 전통 사주표로 바꿔 본다.

- **내 사주 표:** 태어난 시간·날·달·해의 기운을 그림과 짧은 설명으로 보여 준다.
- **내 사주 속 기운:** 내 사주에 어떤 기운이 있는지 정리해 보여 준다.
- **시기별 흐름:** 시기에 따라 달라지는 풀이를 보여 준다.
- **생활 속의 내 사주:** AI가 사주를 참고해 일상에서 해볼 만한 일을 설명한다.
- **보기 방식 선택:** 쉬운 보기와 전통표 중 고른 방식을 다음에도 유지한다.

<p align="center">
  <img src="web/docs/screenshots/saju-map.png" width="220" alt="나의 사주 맵" />
</p>

**사주표에서 바로 물어보기:** 풀이를 읽다가 궁금한 글자나 항목을 누르고 「(캐릭터 이름)에게 물어보기」를 누르면, 그 내용을 이어받은 대화방이 열린다.

<p align="center">
  <img src="web/docs/screenshots/map-table.png" width="220" alt="전통 사주표에서 글자 선택" />
  &nbsp;&nbsp;➜&nbsp;&nbsp;
  <img src="web/docs/screenshots/map-chat.png" width="220" alt="사주표 내용을 이어받은 대화" />
</p>

### ② 캐릭터 대화 - 내 고민 이야기하기

요즘 고민이나 사주에서 궁금한 점을 캐릭터에게 묻는다. 대화는 자동으로 저장되고, 나중에 그대로 이어서 이야기한다.

- 캐릭터는 내 사주와 이전 대화를 참고해서 답한다.
- 지난 대화는 검색하거나 폴더로 묶어 둔다.
- 위기 표현이 나오면 안전을 확인하는 질문과 도움 안내가 나온다.

<p align="center">
  <img src="web/docs/screenshots/chat.png" height="460" alt="캐릭터 대화" />
  <img src="web/docs/screenshots/chat-safety.png" height="460" alt="안전 확인과 상담 안내 카드" />
</p>

### ③ 부적과 은하계 - 오늘을 남기고 돌아보기

오늘의 부적을 받고 하루의 기분과 짧은 메모를 남긴다. 하루씩 기록하다 보면 이번 달에 고른 별자리가 조금씩 채워진다.

- **오늘의 부적:** 내 사주와 그날의 기운에 맞는 부적을 받는다.
- **부적 선정 이유:** 왜 이 부적이 나왔는지 AI가 설명한다.
- **오늘의 조각:** 오늘의 기분을 고르고, 100자까지 메모를 남긴다.
- **나의 은하계:** 이번 달 별자리를 고르고 기록을 쌓아 채운다.
- **지난 기록:** 월별 별자리와 그날 남긴 기록을 다시 보여 준다.

<p align="center">
  <img src="web/docs/screenshots/talisman.png" height="420" alt="오늘의 부적" />
  <img src="web/docs/screenshots/talisman-reason.png" height="420" alt="부적을 고른 이유" />
  <img src="web/docs/screenshots/piece.png" height="420" alt="오늘의 조각" />
  <img src="web/docs/screenshots/galaxy.png" height="420" alt="나의 은하계" />
</p>

**별자리 완성:** 부적을 20번 저장하면 이번 달 별자리가 완성되고, 그 뒤로 저장한 날만큼 별똥별이 뜬다(최대 11개).

<p align="center">
  <img src="web/docs/screenshots/galaxy-complete.gif" width="220" alt="별자리 완성 뒤 별똥별 안내" />
  &nbsp;&nbsp;➜&nbsp;&nbsp;
  <img src="web/docs/screenshots/galaxy-stars.png" width="220" alt="완성 뒤 기록이 별똥별로 뜬 은하계" />
</p>

**십이지신 별자리 12종**

<p align="center">
  <img src="web/docs/screenshots/galaxy-constellations.png" width="100%" alt="십이지신 별자리 12종 선택 화면" />
</p>

## 4. 기능별 코드

| 기능 | 화면 | API | 주요 로직·저장 위치 |
| --- | --- | --- | --- |
| 사주 계산 | [사주 입력](web/src/app/saju/input/page.tsx) | [POST /api/saju](web/src/app/api/saju/route.ts) | [입력 검증·만세력 계산](web/src/lib/server/saju.ts), `saju` |
| 캐릭터 소환 | [소환](web/src/app/summon/page.tsx) | [POST /api/characters](web/src/app/api/characters/route.ts) | 계산된 동물·오행과 이름 저장, `characters` |
| 사주 맵 | [쉬운 보기](web/src/app/saju-map/easy/page.tsx) · [전통표](web/src/app/saju-map/table/page.tsx) | [쉬운 보기 API](web/src/app/api/saju-map/easy/route.ts) · [전통표 API](web/src/app/api/saju-map/table/route.ts) · [보기 설정 저장](web/src/app/api/saju-map/view/route.ts) | [쉬운 보기 계산](web/src/lib/server/sajuMap.ts) · [전통표 계산](web/src/lib/server/sajuTable.ts), AI 풀이: `saju.map`, 보기 설정: `profiles.saju_map_view` |
| 캐릭터 대화 | [대화방](web/src/app/chat/room/page.tsx) · [기록](web/src/app/chat/history/page.tsx) | [메시지 전송](web/src/app/api/chats/messages/route.ts) · [폴더 API](web/src/app/api/chats/folders/route.ts) | [답변·안전 확인 로직](web/src/lib/server/chat.ts), `chat_sessions`, `chat_messages`, `chat_folders` |
| 오늘의 부적 | [부적](web/src/app/talisman/page.tsx) | [부적 API](web/src/app/api/talismans/today/route.ts) · [이유 API](web/src/app/api/fortunes/today/route.ts) | [부적 선정](web/src/lib/server/talisman.ts) · [이유 생성](web/src/lib/server/fortune.ts), `daily_records` |
| 오늘의 조각·은하계 | [조각](web/src/app/galaxy/memo/page.tsx) · [은하계](web/src/app/galaxy/page.tsx) | [별자리 선택](web/src/app/api/galaxy/constellation/route.ts) · [기록 저장](web/src/app/api/galaxy/today/route.ts) · [월별 조회](web/src/app/api/galaxy/route.ts) | 부적·기분·메모: `daily_records`, 월별 별자리 선택: `constellations` |

인증 코드는 [src/lib/auth.ts](web/src/lib/auth.ts)에 있다. 일부 화면의 API 호출 코드는 폴더 이름과 달리 `src/mocks/`에 있다(예: [sajuMap.ts](web/src/mocks/sajuMap.ts)).

## 5. 기술 구성

### 전체 구조

화면과 서버 API를 하나의 Next.js 프로젝트에서 개발했다. 브라우저에서 입력을 받아 API로 보내면 서버가 인증과 입력값을 확인하고, 사주 계산·AI 호출·DB 저장을 처리한다.

```text
브라우저: Next.js 화면 · React · Tailwind CSS · Rive
  ├─ Supabase Auth: 이메일 가입·인증·로그인
  └─ Next.js Route Handlers: 인증 확인·입력 검증·기능 처리
       ├─ manseryeok + 서버 규칙: 사주 계산·부적 선정
       ├─ OpenAI API: 쉬운 풀이 문구·부적 이유·캐릭터 대화
       └─ Supabase
            ├─ PostgreSQL: 사주·캐릭터·대화·하루 기록 저장
            ├─ RLS: 로그인한 사용자의 데이터 접근 범위 제한
            └─ Storage: 프로필 사진 저장
```

### 사용 기술과 선택 이유

| 기술 | 사용한 곳 | 선택 이유 |
| --- | --- | --- |
| Next.js 15 / React 19 | 화면과 서버 API | 화면과 API를 한 프로젝트에서 관리한다. 사주 계산과 AI 호출은 서버에 두고, 화면에서는 API로 결과를 받아 쓴다. |
| TypeScript | 화면과 API의 데이터 타입 | 사주 결과나 대화 메시지를 여러 화면에서 함께 쓴다. 타입을 공유하면 주고받는 값이 달라졌을 때 코드에서 확인하기 쉽다. |
| Tailwind CSS 4 | 화면 스타일과 공통 디자인 값 | 여러 화면에서 같은 색상과 글자 스타일을 쓰기 위해 공통 값을 모아 두고, 컴포넌트마다 필요한 스타일을 바로 적용한다. |
| Supabase Auth / PostgreSQL / Storage | 로그인, 기록, 프로필 사진 | 인증·DB·파일 저장을 한 서비스에서 해결한다. 로그인한 계정에 기록을 연결하고, RLS로 다른 사용자의 데이터에 접근하지 못하도록 설정한다. |
| manseryeok 2.0.0 | 사주 계산 | 양력·음력 변환과 만세력 계산을 라이브러리에 맡긴다. 계산 결과를 AI가 만들게 하지 않고, 서버에서 구한 값을 풀이와 대화에 함께 사용한다. |
| OpenAI API | 쉬운 풀이, 부적 이유, 캐릭터 대화 | 사용자마다 다른 사주와 질문에 맞춰 문장을 쓴다. 계산 결과와 최근 대화를 전달하고, JSON Schema로 화면에서 사용할 응답 형식을 정한다. |
| Rive | 캐릭터 애니메이션 | 제작한 `.riv` 파일을 React 화면에서 바로 재생한다. 소환 화면의 등장 시점에 맞춰 인사를 시작하거나, 캐릭터를 누르면 다시 재생하도록 제어한다. |

### AI가 하는 일

사주와 부적은 서버에서 계산한 뒤 결과를 AI에 전달한다. AI에는 설명과 답변을 작성할 때 지켜야 할 규칙도 함께 보낸다.

| 기능 | 서버에서 하는 일 | AI가 만든 내용과 저장 방식 |
| --- | --- | --- |
| 사주 맵 | 원국·오행·시기별 계산과 전통표 구성 | 시기별 풀이와 생활 속 조언을 작성하고, 사용자별로 저장해 같은 달에는 다시 사용 |
| 오늘의 부적 | 일진과 사용자 사주를 바탕으로 부적 선정 | 부적이 나온 이유를 작성하고, 그날의 기록에 저장해 다시 사용 |
| 캐릭터 대화 | 인증·메시지 검증, 사주 정보와 최근 메시지 최대 20개 조회 | 사주 정보와 최근 대화를 참고해 답변을 작성하고 대화 기록에 저장 |

사용 모델은 `gpt-6-luna`이다. 서버에서 AI를 호출하고, JSON Schema로 응답 형식을 정해 둔다.

AI 응답을 받지 못했을 때 사주 맵과 부적 화면은 기본 설명을 보여 준다. 대화방에서는 메시지를 다시 보내 달라는 안내가 나온다.

### 대화 중 안전 확인

직접적인 위기 표현이 나오거나 안전 확인 질문에 답했을 때는 코드에 정해 둔 순서로 안내한다. 그 외 대화에서는 AI가 보낸 안전 확인 단계에 따라 도움 안내 카드를 보여 준다. AI에는 미래의 성공이나 금전적 이익을 약속하거나, 사용자의 기분과 성격을 단정하지 않도록 지시했다.

## 6. 설치 및 실행

### 실행 전에 필요한 것

| 항목 | 준비 내용 |
| --- | --- |
| Node.js / npm | 로컬 검증 환경: Node.js `24.14.1`, npm `11.11.0` |
| Supabase | 초기 테이블을 생성할 수 있는 프로젝트와 프로젝트 URL·publishable key |
| 이메일 발송 | 가입·비밀번호 복구 인증 코드를 발송할 Supabase Auth 메일 설정 |
| AI 기능 | 서버에서 사용할 API key와 코드에 지정된 `gpt-6-luna` 모델 사용 권한 |

패키지 설치 → Supabase 설정 → 환경변수 설정 → 개발 서버 실행 순서로 진행한다.

### 패키지 설치

레포지토리를 내려받은 뒤 루트 디렉터리에서 실행한다.

```bash
cd web
npm ci
```

### Supabase 초기 설정

새 Supabase 프로젝트의 SQL Editor에서 아래 파일을 순서대로 실행한다. 기존 프로젝트라면 먼저 어떤 파일까지 적용했는지 확인한다.

1. [001_init.sql](web/supabase/migrations/001_init.sql)
2. [002_profiles_trigger.sql](web/supabase/migrations/002_profiles_trigger.sql)
3. [003_galaxy.sql](web/supabase/migrations/003_galaxy.sql)
4. [004_chat.sql](web/supabase/migrations/004_chat.sql)
5. [005_talisman_14.sql](web/supabase/migrations/005_talisman_14.sql)
6. [006_chat_help_card.sql](web/supabase/migrations/006_chat_help_card.sql)
7. [007_saju_map_view.sql](web/supabase/migrations/007_saju_map_view.sql)
8. [008_delete_account.sql](web/supabase/migrations/008_delete_account.sql)
9. [009_chat_safety_steps.sql](web/supabase/migrations/009_chat_safety_steps.sql)
10. [009_profile_avatar.sql](web/supabase/migrations/009_profile_avatar.sql)
11. [010_moods.sql](web/supabase/migrations/010_moods.sql)
12. [011_chat_usage.sql](web/supabase/migrations/011_chat_usage.sql)
13. [012_keep_ai_text.sql](web/supabase/migrations/012_keep_ai_text.sql)

`009`로 시작하는 파일은 두 개이므로 둘 다 실행한다. 테이블 권한과 RLS 정책도 SQL에 들어 있다. 프로필 사진 SQL을 실행하면 비공개 `avatars` 버킷과 사용자별 파일 접근 정책이 함께 만들어진다.

SQL 적용 후 Supabase Auth를 다음과 같이 설정한다.

| 설정 | 값 |
| --- | --- |
| 로그인 방식 | 이메일·비밀번호, 이메일 인증 활성화 |
| 가입·비밀번호 복구 메일 | 링크 대신 코드를 입력하는 화면이므로 두 템플릿에 `{{ .Token }}` 포함 |
| 인증 코드 | 6자리, 유효시간 180초 |
| 재전송 간격 | UI 기준 60초, 서버의 메일 발송 제한도 이에 맞게 확인 |
| 비밀번호 | 영문·숫자 포함 8자 이상 |
| Site URL / 허용 Redirect URL | 로컬 실행 주소 `http://localhost:3000` 등록 |
| 메일 발송 | 인증 메일을 받을 수 있도록 SMTP 발송 경로 설정 |

### 환경변수

서버를 실행할 터미널이나 실행 도구에서 아래 세 환경변수를 설정한다. 실제 비밀값은 저장소에 커밋하지 않는다.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
OPENAI_API_KEY=YOUR_SERVER_API_KEY
```

`NEXT_PUBLIC_`로 시작하는 변수는 브라우저에서도 사용하고, `OPENAI_API_KEY`는 서버에서만 읽는다. 값을 바꾼 뒤에는 개발 서버를 다시 시작한다. 프로덕션용 공개 변수는 빌드 전에 설정해야 한다.

`OPENAI_API_KEY`가 없으면 캐릭터가 답하지 못하고, 사주 맵과 부적 화면은 기본 설명으로 나온다.

### 개발 서버와 빌드

아래 명령은 `web/`에서 실행한다.

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`에 접속한다. 이메일 가입 → 메일로 받은 코드 인증 → 사주 입력 → 캐릭터 소환을 완료하면 홈으로 이동한다. 사주 맵·대화·기록 기능은 로그인과 초기 설정 이후에 이용한다.

프로덕션 실행 시에는 빌드를 먼저 완료한 뒤 서버를 시작한다.

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과 실행
npm run start
```

린트와 타입 검사는 아래 명령으로 실행한다.

```bash
npm run lint
npx tsc --noEmit
```

### 휴대폰에서 보기 (PWA)

[배포 주소](https://sa-i-app.vercel.app)를 휴대폰 브라우저로 열고 홈 화면에 추가하면 주소창 없이 앱처럼 열린다.

| 기기 | 방법 |
| --- | --- |
| iPhone | Safari로 접속 → 공유 버튼 → 「홈 화면에 추가」 |
| Android | Chrome으로 접속 → 메뉴(⋮) → 「홈 화면에 추가」 또는 「앱 설치」 |

기록은 계정에 저장되므로 홈 화면 앱에서도 그대로 보인다. iPhone은 홈 화면 앱이 Safari와 로그인 상태를 따로 가지므로 처음 열 때 한 번 더 로그인한다.

## 7. 테스트

### 계산과 대화 분기 테스트

2026-12-02, 커밋 `3dc5a90` 이후 작업본에서 아래 스크립트 5개를 실행해 모두 통과했다(Node.js `24.14.1`, npm `11.11.0`).

| 검사 대상 | 주요 확인 내용 | 실행 결과 |
| --- | --- | --- |
| [사주 계산](web/src/lib/server/saju.check.ts) | 예시 사주의 원국·오행·캐릭터 값, 시간 모름, 음력 입력, 잘못된 입력 거부 | 통과 |
| [쉬운 사주 맵](web/src/lib/server/sajuMap.check.ts) | 사주 표와 기운 관계, 시간 모름, 대운 구간, 월 변경, 기본 문구와 AI 문구 적용 | 통과 |
| [전통표](web/src/lib/server/sajuTable.check.ts) | 십성·지장간·오행 비율 등 예시 결과, 절기 경계의 연·월 처리, 시간 모름 | 통과 |
| [부적 선정](web/src/lib/server/talisman.check.ts) | 날짜별 선정 예시, 일간 10개에 대한 1년 모의 기록의 14종 분포·최근 9일 중복 회피 | 통과 |
| [대화 분기](web/src/lib/server/chat.check.ts) | 위기 표현 판별 예시, 안전 확인 선택지 분기, 대화 제목과 사주 정보 구성 | 통과 |

로컬에서 계산 결과와 대화 분기만 확인하는 스크립트이고, DB 저장과 AI 응답은 다음 절에서 실제 계정으로 따로 확인했다. 실행은 `web/`에서 한다.

```bash
npx jiti src/lib/server/saju.check.ts
npx jiti src/lib/server/sajuMap.check.ts
npx jiti src/lib/server/sajuTable.check.ts
npx jiti src/lib/server/talisman.check.ts
npx jiti src/lib/server/chat.check.ts
```

### 실제 계정으로 확인한 내용

| 기능 | 확인 방법 | 결과 |
| --- | --- | --- |
| 캐릭터 소환 | 실제 계정으로 캐릭터 생성 후 재로그인 | 생성·재로그인 동작 확인 |
| 오늘의 부적 | 부적을 뽑은 뒤 같은 날 다시 진입하고 이유 조회(2026-11-30) | 동일 부적 표시, 생성한 이유의 저장값 반환 확인 |
| 은하계 | 실제 계정으로 월별 조회·별자리 선택 API 호출(2026-11-30) | 두 API의 동작 확인 |
| 캐릭터 대화 | 실제 계정으로 메시지 전송(2026-11-30) | AI 답변 2회 확인 |
| 대화 기록·안전 확인 | 브라우저에서 기록·폴더 화면과 안전 확인 선택지 조작(2026-12-01) | 화면 표시와 상담·긴급 도움 카드로 이어지는 분기 확인 |

### 사용자 테스트

사용자 테스트는 아직 하지 않았다. 기획 배경에서 정리한 문제가 실제로 줄었는지 아래 계획으로 확인할 예정이다.

- 대상: 사주 앱이나 사주 풀이를 본 적 있는 5~10명
- 기간: 첫날 과제 수행 후 1주 동안 사용, 마지막 날 설문

| 확인할 문제 | 지표 | 측정 방법 | 목표 |
| --- | --- | --- | --- |
| 사주 용어가 어렵다 | 풀이 이해도 (5점 척도) | 같은 사주를 전통표와 쉬운 버전으로 보여 주고, 각각 "이 풀이를 이해했다"에 응답 | 쉬운 버전 평균이 전통표보다 1점 이상 높음 |
| 사주 용어가 어렵다 | 과제 수행 시간 | "내 사주의 '나'가 어떤 기운인지 설명하기"를 기존 사주 앱과 SA:I에서 각각 수행 | SA:I에서 더 짧음 |
| 풀이를 읽은 뒤 더 묻고 싶다 | 대화로 이어진 참여자 수 | 첫날 과제 중 사주 맵에서 캐릭터 대화로 넘어가 질문했는지 관찰 | 참여자 절반 이상 |
| 지난 결과를 다시 보고 싶다 | 기록을 남긴 날 수 | 1주 동안 `daily_records`에 저장된 부적·조각 수 | 참여자 평균 3일 이상 |
| 지난 결과를 다시 보고 싶다 | 다시 보기 만족도 (5점 척도) | 마지막 날 설문 "지난 기록을 쉽게 다시 찾을 수 있었다" + 불편한 점 자유 응답 | 평균 4점 이상 |

결과는 이 절에 지표별 수치와 자유 응답 요약으로 기록하고, 불편한 점은 8. 남은 작업에 반영한다.

## 8. 완성한 기능과 남은 작업

### 완성한 기능

- 이메일 가입·인증·로그인과 계정 관리
- 사주 계산과 캐릭터 소환
- 쉬운 사주 맵·전통표와 보기 방식 저장
- 캐릭터 대화와 기록 검색·폴더 관리
- 오늘의 부적, 기분·메모 저장과 월별 은하계 조회

### 남은 작업

- 실제 알림 발송 (알림 설정 화면과 기기 내 설정 저장은 구현)
- 사주 계산 결과를 외부 서비스와 대조
- 사주 정보 입력 중 화면을 나가도 작성 내용 복원
- 사용자 테스트 진행과 피드백 반영

## 9. 프로젝트 구조

```text
web/
├─ src/
│  ├─ app/                  페이지와 API Route Handlers
│  ├─ components/           공통 UI와 기능별 화면 구성 요소
│  ├─ lib/
│  │  ├─ server/            사주 계산·AI 생성·확인 스크립트
│  │  └─ supabase/          브라우저·서버 Supabase 클라이언트
│  ├─ mocks/                일부 API 호출 코드와 고정 데이터
│  ├─ content/              약관 등 화면 콘텐츠
│  └─ middleware.ts         인증 세션 갱신
├─ public/                  캐릭터·부적 이미지와 Rive 리소스
├─ supabase/migrations/     테이블·권한·RLS·Storage 설정
└─ docs/                    캐릭터 리소스 메모와 README 화면 사진
```

## 10. 팀과 협업

### 역할 분담

| 이름 | 직무 | GitHub 계정 | 담당 기능 |
| --- | --- | --- | --- |
| 정지수 | 프론트엔드 | [@STOPWATER47](https://github.com/STOPWATER47) | 주요 화면·공통 UI 구현 |
| 김하늘 | 백엔드 개발 | [@hnneul](https://github.com/hnneul) | API·DB 구축, AI·화면 연동 |
| 이하은 | 기획·디자인 | - | 서비스 기획·UI/UX 디자인 |
| 정수진 | 기획·디자인 | - | 서비스 기획·UI/UX 디자인 |
| 고승현 | 캐릭터 애니메이션·영상 | [@seunghyko](https://github.com/seunghyko) | 캐릭터 애니메이션 및 시연 영상 제작 |

### 협업 방식

화면 설계는 Figma에서, 기획과 기능 명세는 Notion에서 공유했다. 프론트엔드와 백엔드를 각각 개발해 PR로 합친 뒤에는 대화·부적·마이 등 기능별 브랜치에서 작업했다. 화면은 Figma 시안에 맞춰 조정하면서 서버 API를 연결했다.

### 주요 PR

| 작업 | 관련 이력 |
| --- | --- |
| 프론트엔드 화면 반영 | [PR #5](https://github.com/hnneul/SA-I/pull/5) |
| 백엔드 및 화면 API 연동 반영 | [PR #6](https://github.com/hnneul/SA-I/pull/6) |
| 캐릭터 대화 기능 반영 | [PR #8](https://github.com/hnneul/SA-I/pull/8) |
| 마이 화면·프로필 기능 반영 | [PR #10](https://github.com/hnneul/SA-I/pull/10) |

## 관련 문서

- [Figma](https://www.figma.com/design/9pOlFmHKi1IlJbNHStwCjV/SA-I-%EC%99%80%EC%9D%B4%EC%96%B4%ED%94%84%EB%A0%88%EC%9E%84?node-id=3-2) - 화면 설계와 사용자 흐름
- [Notion](https://app.notion.com/p/SA-I-3d65a1a20772800c90bef73980df1912) - 백엔드 기능 명세·할 일 정리
