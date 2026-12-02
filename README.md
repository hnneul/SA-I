# SA:I

사주를 나를 닮은 캐릭터로 만나고, 대화와 하루의 기록으로 이어 가는 웹 서비스다.

생년월일과 태어난 시간·장소로 사주를 계산하고, 일주의 동물과 오행으로 캐릭터를 만든다. 사용자는 쉬운 사주 맵으로 결과를 살펴보고, 캐릭터와 고민을 이야기하거나 오늘의 부적과 기분·메모를 나의 은하계에 남길 수 있다.

- 디자인: [Figma 와이어프레임](https://www.figma.com/design/9pOlFmHKi1IlJbNHStwCjV/SA-I-%EC%99%80%EC%9D%B4%EC%96%B4%ED%94%84%EB%A0%88%EC%9E%84?node-id=3-2)

## 1. 문제와 대상 사용자

### 대상 사용자와 문제

SA:I는 사주에 관심이 있으면서 쉬운 설명, 자신의 고민에 관한 후속 대화, 기록을 다시 보는 경험을 원하는 사용자를 대상으로 한다. 기존 서비스 이용 불편과 AI 사주 활용 사례를 바탕으로 다음 사용 상황에 주목했다.

SA:I는 다음 사용 상황을 대상으로 한다.

- 사주 결과의 한자와 전문 용어를 쉬운 설명으로 이해하고 싶은 경우
- 결과를 읽은 뒤 자신의 고민에 관해 추가로 이야기하고 싶은 경우
- 하루의 기분과 짧은 메모를 쌓고 다시 살펴보고 싶은 경우

### 문제의 근거

| 확인한 근거 | 자료와 출처 | SA:I의 설계 방향 |
| --- | --- | --- |
| 앱 이용이 어렵다는 개별 의견 | 발표자료 7페이지의 점신 Google Play 리뷰(2026.11.07) | 핵심 기능으로 이어지는 사용자 흐름과 쉬운 보기 제공 |
| 이전 결과를 다시 보기 위한 저장 기능 요청 | 발표자료 7페이지의 포스텔러 Google Play 리뷰(2026.09.12). 타로 결과에 관한 의견이다 | 부적·대화·하루 기록을 저장하고 다시 조회할 수 있게 설계 |
| 실제 고민을 사주 기반 AI 대화에 가져오는 이용 사례 | 한국일보(2026.04.21)는 24세 취업준비생이 인턴 지원을 고민하며 제미나이에 사주 기반 조언을 구한 사례를 보도했다. [기사 원문](https://www.hankookilbo.com/news/article/A2026041410340000674) · 발표자료 8페이지 | 계산된 사주 정보와 대화 이력을 바탕으로 이어지는 캐릭터 대화 |
| 사주 결과를 본 뒤 용어 뜻을 찾아보는 행동 | 데일리안(2026.11.26)은 포스텔러 측 자료를 인용해, 만세력 웹사이트에서 결과를 본 이용자의 약 30%가 용어 설명 기능을 사용했다고 보도했다. [기사 원문](https://www.dailian.co.kr/news/view/1719758) · 발표자료 9페이지 | 전문 용어를 풀어 쓰는 쉬운 사주 맵과 전통표를 함께 제공 |

위 자료에서 도출한 설계 방향은 쉬운 설명, 후속 대화, 저장·재조회다. 개별 리뷰는 불편의 사례이며 전체 이용자의 의견을 대표하지 않는다. 용어 설명 이용률 약 30%는 추가 설명을 찾아본 행동을 나타내며, 결과를 이해하지 못한 이용자의 비율을 뜻하지 않는다. 또한 이 자료는 문제와 사용 행동의 근거이며 SA:I의 사용성이나 개선 효과를 검증한 결과와는 구분한다.

## 2. 해결 방식과 차별점

SA:I는 사주 결과를 이해하고, 자신의 고민을 이야기하고, 하루를 기록하는 경험을 하나의 흐름으로 연결한다.

| 문제·사용 상황 | 해결 방식 |
| --- | --- |
| 사주 용어가 낯설어 추가 설명이 필요하다 | 쉬운 설명과 시각 요소로 구성한 사주 맵을 제공하고, 전통표도 함께 확인할 수 있게 한다 |
| 사주 결과를 자신의 고민과 연결해 더 묻고 싶다 | 사용자의 사주 정보와 이전 대화 맥락을 바탕으로 캐릭터와 대화를 이어 간다 |
| 이전 결과와 기록을 다시 보고 싶다 | 부적·대화·기분·메모를 저장하고 다시 조회할 수 있게 한다 |

SA:I의 특징은 **사주로 만들어진 캐릭터가 풀이·대화·기록을 연결한다는 점**이다. 사용자가 남긴 하루의 기록은 나의 은하계에 별자리로 쌓인다.

사주 계산과 부적 선정은 서버의 규칙으로 처리하고, AI는 계산된 정보를 쉬운 문장으로 풀거나 대화를 생성하는 역할을 맡는다.

## 3. 핵심 기능과 사용자 흐름

아래 이미지는 기능별 UI 참고 화면이다.

**시작 과정:** 이메일 가입·인증 → 사주 정보 입력 → 캐릭터 소환 → 홈

입력한 사주를 서버에서 계산하고, 일지의 동물과 일간의 오행으로 나만의 캐릭터를 만든다. 양력·음력·윤달과 태어난 시간 모름을 지원한다.

<p align="center">
  <img src="web/docs/screenshots/home.png" width="220" alt="홈 화면" />
</p>

### ① 사주 맵 - 내 사주 이해하기

어려운 한자와 전문 용어로 구성된 사주 결과를 일상적인 언어와 시각적 요소로 쉽게 이해할 수 있도록 제공한다.

- **내 사주 표:** 태어난 시간·날·달·해에 해당하는 기운을 오행 이미지와 쉬운 설명으로 시각화
- **내 사주 속 기운:** 자신의 사주를 구성하는 기운과 특징 확인
- **시기별 흐름:** 시기에 따른 사주 흐름 확인
- **생활 속의 내 사주:** 계산된 사주 정보를 바탕으로 일상과 연결된 AI 풀이 제공
- **보기 방식 선택:** 쉬운 보기와 전통 사주표 전환 및 사용자 설정 저장

<p align="center">
  <img src="web/docs/screenshots/saju-map.png" width="220" alt="나의 사주 맵" />
</p>

### ② 캐릭터 대화 - 내 고민 이야기하기

자신의 사주를 기반으로 생성된 캐릭터와 일상의 고민을 이야기할 수 있다. 단순히 사주 결과를 읽는 데 그치지 않고 후속 질문을 통해 대화를 이어 간다.

- 사용자의 사주 정보와 이전 대화 맥락을 반영한 AI 답변
- 대화 내용 자동 저장 및 이전 대화 이어가기
- 대화 기록 검색 및 폴더별 관리
- 위기 표현에 대한 안전 확인 및 도움 연결 안내

<p align="center">
  <img src="web/docs/screenshots/chat.png" width="220" alt="캐릭터 대화" />
</p>

### ③ 부적과 은하계 - 오늘을 남기고 돌아보기

매일 자신의 사주와 그날의 기운을 바탕으로 부적을 받고, 하루의 감정과 이야기를 별자리 형태로 기록할 수 있다.

- **오늘의 부적:** 사용자 사주와 당일 기운을 기반으로 개인화된 부적 선정
- **부적 선정 이유:** 자신의 기운과 오늘의 기운을 바탕으로 AI 설명 제공
- **오늘의 조각:** 하루의 기분과 최대 100자의 메모 기록
- **나의 은하계:** 이번 달 별자리를 선택하고, 저장한 하루의 기록이 별자리로 쌓이는 시각적 경험
- **기록 조회:** 월별 별자리와 이전에 저장한 기록 확인

<p align="center">
  <img src="web/docs/screenshots/talisman.png" width="220" alt="오늘의 부적" />
  <img src="web/docs/screenshots/galaxy.png" width="220" alt="나의 은하계" />
</p>

## 4. 기능별 구현 근거

핵심 기능별 화면, API, 처리 로직과 저장 위치는 다음과 같다.

| 기능 | 화면 | API | 주요 로직·저장 위치 |
| --- | --- | --- | --- |
| 사주 계산 | [사주 입력](web/src/app/saju/input/page.tsx) | [POST /api/saju](web/src/app/api/saju/route.ts) | [입력 검증·만세력 계산](web/src/lib/server/saju.ts), `saju` |
| 캐릭터 소환 | [소환](web/src/app/summon/page.tsx) | [POST /api/characters](web/src/app/api/characters/route.ts) | 계산된 동물·오행과 이름 저장, `characters` |
| 사주 맵 | [쉬운 보기](web/src/app/saju-map/easy/page.tsx) · [전통표](web/src/app/saju-map/table/page.tsx) | [쉬운 보기 API](web/src/app/api/saju-map/easy/route.ts) · [전통표 API](web/src/app/api/saju-map/table/route.ts) · [보기 설정 저장](web/src/app/api/saju-map/view/route.ts) | [쉬운 보기 계산](web/src/lib/server/sajuMap.ts) · [전통표 계산](web/src/lib/server/sajuTable.ts), AI 풀이: `saju.map`, 보기 설정: `profiles.saju_map_view` |
| 캐릭터 대화 | [대화방](web/src/app/chat/room/page.tsx) · [기록](web/src/app/chat/history/page.tsx) | [메시지 전송](web/src/app/api/chats/messages/route.ts) · [폴더 API](web/src/app/api/chats/folders/route.ts) | [답변·안전 확인 로직](web/src/lib/server/chat.ts), `chat_sessions`, `chat_messages`, `chat_folders` |
| 오늘의 부적 | [부적](web/src/app/talisman/page.tsx) | [부적 API](web/src/app/api/talismans/today/route.ts) · [이유 API](web/src/app/api/fortunes/today/route.ts) | [부적 선정](web/src/lib/server/talisman.ts) · [이유 생성](web/src/lib/server/fortune.ts), `daily_records` |
| 오늘의 조각·은하계 | [조각](web/src/app/galaxy/memo/page.tsx) · [은하계](web/src/app/galaxy/page.tsx) | [별자리 선택](web/src/app/api/galaxy/constellation/route.ts) · [기록 저장](web/src/app/api/galaxy/today/route.ts) · [월별 조회](web/src/app/api/galaxy/route.ts) | 부적·기분·메모: `daily_records`, 월별 별자리 선택: `constellations` |

`src/mocks/`의 일부 파일은 실제 인증과 서버 API 호출을 담당한다. [auth.ts](web/src/mocks/auth.ts)는 Supabase Auth에, [sajuMap.ts](web/src/mocks/sajuMap.ts)는 사주 맵 API에 연결되어 있다.

## 5. 기술 구조와 선정 이유

### 시스템 구조

Next.js 프로젝트 안에서 화면과 서버 API를 함께 구성한다. 브라우저는 사용자 입력과 화면 표시를 담당하고, 서버 API는 인증 확인, 입력 검증, 사주 계산, AI 호출과 데이터 저장을 처리한다.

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

### 기술 선정 이유

| 기술 | 사용 목적 | 선택 이유 |
| --- | --- | --- |
| Next.js 15 / React 19 | 화면과 서버 API 구현 | App Router와 Route Handlers로 사용자 흐름과 API를 한 프로젝트에서 관리한다 |
| TypeScript | 화면·API의 데이터 타입 정의 | 사주 결과와 대화 등 기능별 데이터 구조를 명시하고 타입 검사로 연결 오류를 확인한다 |
| Tailwind CSS 4 | 화면 스타일 구현 | 공통 색상과 타이포그래피를 토큰으로 관리해 화면 간 일관성을 유지한다 |
| Supabase Auth / PostgreSQL / Storage | 인증·데이터·파일 저장 | 사용자 계정과 기록을 연결하고, RLS 정책으로 사용자별 접근 범위를 정의한다 |
| manseryeok 2.0.0 | 만세력 계산 | 사주 계산을 서버에서 처리하고, 같은 입력에 대한 계산 결과를 확인 스크립트로 검사할 수 있게 한다 |
| OpenAI API | 쉬운 풀이와 캐릭터 대화 생성 | 계산된 정보를 일상 언어로 전달하고 사용자의 질문과 대화 맥락에 맞는 답변을 생성한다 |
| Rive | 캐릭터 애니메이션 표시 | 동물·오행별 캐릭터 리소스를 웹 화면에서 재생한다 |

### 계산과 문장 생성의 역할 분리

사주 계산과 부적 선정의 기준은 서버 코드에 두고, AI에는 계산된 정보와 문장 작성 지침을 전달한다.

| 기능 | 서버 처리 | AI 역할·결과 활용 |
| --- | --- | --- |
| 사주 맵 | 원국·오행·시기별 계산과 전통표 구성 | 쉬운 보기의 시기별 흐름·생활 문구 생성. 사용자별로 월 단위 저장·재사용 |
| 오늘의 부적 | 일진과 사용자 사주를 바탕으로 부적 선정 | 선정된 부적의 이유를 문장으로 생성. 사용자별 해당 날짜 기록에 저장·재사용 |
| 캐릭터 대화 | 인증·메시지 검증, 사주 정보와 최근 메시지 최대 20개 조회 | 전달된 맥락에 맞는 답변 생성 후 대화 기록에 저장 |

현재 코드의 모델 식별자는 `gpt-6-luna`다. AI 호출은 서버에서 처리하며 응답 형식은 JSON Schema로 지정한다. 사주 맵 문구 생성에 실패하면 기본 문구를 표시하고, 부적 이유를 불러오지 못하면 화면의 기본 설명을 유지한다. 대화 생성에 실패하면 재전송 안내를 표시한다.

### 대화 안전 처리

직접적인 위기 표현과 안전 확인 선택지는 고정된 분기 로직으로 처리한다. 일반 대화는 AI 응답에 포함된 안전 확인 단계에 따라 도움 연결 카드를 표시할 수 있다. 생성 프롬프트에는 미래의 성공·금전 등을 약속하거나 기분·성격을 단정하지 않는 원칙을 둔다.

## 6. 설치 및 실행

### 사전 준비

| 항목 | 준비 내용 |
| --- | --- |
| Node.js / npm | 문서 정리 시 확인한 로컬 버전은 Node.js `24.14.1`, npm `11.11.0`이다. |
| Supabase | 초기 테이블을 생성할 수 있는 프로젝트와 프로젝트 URL·publishable key |
| 이메일 발송 | 가입·비밀번호 복구 인증 코드를 발송할 Supabase Auth 메일 설정 |
| AI 기능 | 서버에서 사용할 API key와 코드에 지정된 `gpt-6-luna` 모델 사용 권한 |

아래 순서대로 의존성 설치 → Supabase 초기 설정 → 환경변수 설정 → 서버 실행을 진행한다.

### 의존성 설치

레포지토리를 내려받은 뒤 루트 디렉터리에서 실행한다.

```bash
cd web
npm ci
```

### Supabase 초기 설정

새 프로젝트의 SQL Editor에서 아래 파일을 순서대로 실행한다. 기존 프로젝트에 일괄 재실행하는 절차가 아니며, 이미 적용한 파일은 적용 여부를 확인한다.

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

`009` 접두사 파일은 두 개이며 모두 적용 대상이다. 프로필 사진 SQL은 비공개 `avatars` 버킷과 사용자별 파일 접근 정책도 생성한다. 테이블 권한과 RLS 정책은 SQL에 포함되어 있다.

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

서버를 실행할 터미널이나 실행 도구의 환경변수 설정에서 아래 세 변수를 제공한다. 비밀값을 코드·README·`.env.local`에 기록하지 않는 프로젝트 규칙에 따라 실제 값은 문서에 넣지 않는다.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
OPENAI_API_KEY=YOUR_SERVER_API_KEY
```

위 값은 형식을 보여 주는 예시다. Supabase 프로젝트 URL과 publishable key는 사용하는 프로젝트의 값으로 설정한다. `NEXT_PUBLIC_` 변수는 브라우저에서 사용하며, `OPENAI_API_KEY`는 서버에서만 읽는다. 환경변수를 변경하면 개발 서버를 다시 시작하고, 프로덕션용 공개 변수는 빌드 전에 설정한다.

AI 환경변수가 없으면 대화 생성은 실패한다. 쉬운 사주 맵은 기본 문구를 표시하며, 부적 이유 생성 실패 시 화면의 기본 설명을 유지한다.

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

정적 검사 명령은 다음과 같다.

```bash
npm run lint
npx tsc --noEmit
```

## 7. 검증 방법과 결과

### 계산·분기 로직 검증

2026-12-02에 아래 확인 스크립트 5개를 실행해 모두 통과했다. 실행 환경은 Node.js `24.14.1`, npm `11.11.0`이며, 검사 대상은 HEAD `75cd40d`를 기준으로 한 로컬 작업 상태다. 제출 최종본에 대한 검증과는 구분한다.

| 검사 대상 | 주요 확인 내용 | 실행 결과 |
| --- | --- | --- |
| [사주 계산](web/src/lib/server/saju.check.ts) | 예시 사주의 원국·오행·캐릭터 값, 시간 모름, 음력 입력, 잘못된 입력 거부 | 통과 |
| [쉬운 사주 맵](web/src/lib/server/sajuMap.check.ts) | 사주 표와 기운 관계, 시간 모름, 대운 구간, 월 변경, 기본 문구와 AI 문구 적용 | 통과 |
| [전통표](web/src/lib/server/sajuTable.check.ts) | 십성·지장간·오행 비율 등 예시 결과, 절기 경계의 연·월 처리, 시간 모름 | 통과 |
| [부적 선정](web/src/lib/server/talisman.check.ts) | 날짜별 선정 예시, 일간 10개에 대한 1년 모의 기록의 14종 분포·최근 9일 중복 회피 | 통과 |
| [대화 분기](web/src/lib/server/chat.check.ts) | 위기 표현 판별 예시, 안전 확인 선택지 분기, 대화 제목과 사주 정보 구성 | 통과 |

이번 검사는 로컬 계산과 분기 로직을 대상으로 하며 실제 DB 저장이나 AI 응답 생성은 포함하지 않는다. `web/`에서 다음 명령으로 실행한다. 아래 명령은 추가 패키지 설치를 허용하지 않으므로 실행 환경에 `jiti`가 준비되어 있어야 한다.

```bash
npm exec --no -- jiti src/lib/server/saju.check.ts
npm exec --no -- jiti src/lib/server/sajuMap.check.ts
npm exec --no -- jiti src/lib/server/sajuTable.check.ts
npm exec --no -- jiti src/lib/server/talisman.check.ts
npm exec --no -- jiti src/lib/server/chat.check.ts
```

### 기능 연동 확인 기록

| 기능 | 확인 방법 | 결과 |
| --- | --- | --- |
| 캐릭터 소환 | 실제 계정으로 캐릭터 생성 후 재로그인 | 생성·재로그인 동작 확인 |
| 오늘의 부적 | 부적을 뽑은 뒤 같은 날 다시 진입하고 이유 조회(2026-11-30) | 동일 부적 표시, 생성한 이유의 저장값 반환 확인 |
| 은하계 | 실제 계정으로 월별 조회·별자리 선택 API 호출(2026-11-30) | 두 API의 동작 확인 |
| 캐릭터 대화 | 실제 계정으로 메시지 전송(2026-11-30) | AI 답변 2회 확인 |
| 대화 기록·안전 확인 | 브라우저에서 기록·폴더 화면과 안전 확인 선택지 조작(2026-12-01) | 화면 표시와 상담·긴급 도움 카드로 이어지는 분기 확인 |

### 사용자 검증과 개선 효과

현재 사용자 대상 사용성 테스트와 개선 전후 비교는 진행하지 않았다. 향후 사주 설명 이해도, 기록 저장·조회 과업의 완료 여부와 사용자 피드백을 통해 검증할 예정이다.

## 8. 구현 범위와 남은 작업

### 구현 범위

- 이메일 가입·인증·로그인과 계정 관리
- 사주 계산과 캐릭터 소환
- 쉬운 사주 맵·전통표와 보기 방식 저장
- 캐릭터 대화와 기록 검색·폴더 관리
- 오늘의 부적, 기분·메모 저장과 월별 은하계 조회

### 제한 사항과 향후 작업

- 알림은 화면과 기기 내 설정 저장까지 구현했으며, 실제 발송은 지원하지 않는다.
- 사주 계산의 외부 서비스 비교 검증과 입력 중 이탈 시 복원을 진행할 예정이다.
- 사용자 테스트를 통해 설명의 이해도와 사용 흐름을 검증할 예정이다.

## 9. 프로젝트 구조

```text
web/
├─ src/
│  ├─ app/                  페이지와 API Route Handlers
│  ├─ components/           공통 UI와 기능별 화면 구성 요소
│  ├─ lib/
│  │  ├─ server/            사주 계산·AI 생성·확인 스크립트
│  │  └─ supabase/          브라우저·서버 Supabase 클라이언트
│  ├─ mocks/                실제 API 호출 코드·고정 데이터 혼재
│  └─ content/              약관 등 화면 콘텐츠
├─ public/                  캐릭터·부적 이미지와 Rive 리소스
├─ supabase/migrations/     테이블·권한·RLS·Storage 설정
├─ docs/                    진행 상황과 기능별 설계 메모
└─ middleware.ts            인증 세션 갱신
```

## 10. 팀과 협업

### 역할 분담

| 이름 | 직무 | GitHub 계정 | 담당 기능 |
| --- | --- | --- | --- |
| 정지수 | 프론트엔드 | [@STOPWATER47](https://github.com/STOPWATER47) | 프론트엔드 화면 구현 |
| 김하늘 | 백엔드 개발 | [@hnneul](https://github.com/hnneul) | API·DB 구축 및 서비스 연동 |
| 이하은 | 기획·디자인 | - | 서비스 기획·UI/UX 디자인 |
| 정수진 | 기획·디자인 | - | 서비스 기획·UI/UX 디자인 |
| 고승현 | 캐릭터 애니메이션·영상 | - | 캐릭터 애니메이션 및 시연 영상 제작 |

### 협업 방식

Figma로 화면 구성과 사용자 흐름을 공유하고, Notion으로 기획과 기능 명세를 정리했다. 프론트엔드와 백엔드는 브랜치를 나누어 개발한 뒤 PR로 통합했으며, 이후 대화·부적·마이 등 기능별 브랜치에서 구현과 수정을 진행했다. 화면 구현 과정에서는 Figma 시안을 기준으로 레이아웃과 인터랙션을 조정하고 서버 API를 연결했다.

### 주요 개발·통합 이력

| 작업 | 관련 이력 |
| --- | --- |
| 프론트엔드 화면 반영 | [PR #5](https://github.com/hnneul/SA-I/pull/5) |
| 백엔드 및 화면 API 연동 반영 | [PR #6](https://github.com/hnneul/SA-I/pull/6) |
| 캐릭터 대화 기능 반영 | [PR #8](https://github.com/hnneul/SA-I/pull/8) |
| 마이 화면·프로필 기능 반영 | [PR #10](https://github.com/hnneul/SA-I/pull/10) |

## 관련 문서

- [Figma](https://www.figma.com/design/9pOlFmHKi1IlJbNHStwCjV/SA-I-%EC%99%80%EC%9D%B4%EC%96%B4%ED%94%84%EB%A0%88%EC%9E%84?node-id=3-2) - 화면 설계와 사용자 흐름
- [Notion](https://app.notion.com/p/SA-I-3d65a1a20772800c90bef73980df1912) - 백엔드 기능 명세·할 일 정리
