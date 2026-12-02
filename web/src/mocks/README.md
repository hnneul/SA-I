# mocks

실제 서버 API 호출 코드와 고정 데이터, 기존 임시 함수가 함께 있는 폴더다.

- `sajuMap.ts`: 쉬운 사주 맵·전통표 조회와 보기 설정 저장 API 호출
- `chat.ts`: 대화 화면의 추천 질문
- `talisman.ts`: 부적 정의·이미지 경로와 기존 임시 함수
- `saju.ts`: 출생 연도를 기준으로 캐릭터를 정하는 기존 임시 함수

실제 사주 계산과 부적 선정은 `src/lib/server/`에서 처리한다. 인증은 `src/lib/auth.ts`, 사주·캐릭터·부적 API 호출은 `src/lib/store.ts`에서 관리한다.
