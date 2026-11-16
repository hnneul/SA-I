-- SA:I 초기 테이블 (노션 「SA:I 백엔드 할 일 정리」 5. 예상 데이터 기준)
-- 프로젝트 설정: 새 테이블 자동 노출 꺼짐, 자동 RLS 켜짐
-- → 테이블마다 grant(문 열기)와 RLS 정책(본인 행만)을 직접 넣음
-- 로그인 안 한 사용자(anon)에게는 아무 권한도 주지 않음
-- 탈퇴(auth.users 삭제) 시 on delete cascade로 모든 데이터가 함께 지워짐

-- 1. profiles: 이름(실명), 진행 상태, 약관·수신 동의, 첫 저장 안내 여부 (사용자당 1개)
create table public.profiles (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text check (char_length(name) between 1 and 8),
  progress text not null default 'signed_up'
    check (progress in ('signed_up', 'saju_done', 'character_done')),
  terms_agreed_at timestamptz,
  marketing_agreed boolean not null default false,
  first_save_guided boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. saju: 입력값, 태어난 곳, 계산 결과, 사주 맵 풀이 (사용자당 1개)
create table public.saju (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  birth_year smallint not null check (birth_year between 1900 and 2100),
  birth_month smallint not null check (birth_month between 1 and 12),
  birth_day smallint not null check (birth_day between 1 and 31),
  calendar text not null check (calendar in ('solar', 'lunar')),
  leap_month boolean not null default false,
  birth_time time, -- 1분 단위, 모르면 null
  gender text not null check (gender in ('female', 'male')),
  birth_place text, -- 시·도 또는 해외, 모르면 null
  experience text check (experience in ('new', 'familiar')),
  result jsonb, -- 계산 결과 (사주 팔자, 오행 분포 등)
  map jsonb, -- 사주 맵 풀이 문구 (계산 때 1회 생성, 사주 수정 시 다시 생성)
  updated_at timestamptz not null default now()
);

-- 3. characters: 띠, 오행, 사용자 입력 이름 (사용자당 1개)
create table public.characters (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  zodiac text not null check (zodiac in (
    'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
    'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'
  )),
  element text not null check (element in ('wood', 'fire', 'earth', 'metal', 'water')),
  name text not null check (name ~ '^[가-힣0-9]{2,8}$'), -- 2~8자, 한글과 숫자
  created_at timestamptz not null default now()
);

-- 4. daily_records: 일진, 십성, 부적, 운세, 감정, 메모 (사용자 + 날짜당 1개)
-- 은하계의 별은 여기서 계산: 저장한 날 = 희미한 별, 메모가 있으면 밝은 별
create table public.daily_records (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null, -- 한국 시간 기준 날짜
  iljin text, -- 일진
  ten_god text, -- 일간 × 천간 십성
  talisman text not null, -- 부적 키워드 id
  fortune jsonb, -- 운세 상세 (AI 응답 JSON)
  saved boolean not null default false, -- 은하계에 저장했는지
  mood text check (mood in ('차분함', '기쁨', '설렘', '불안', '지침')),
  memo text,
  memo_at timestamptz,
  fortune_feedback text check (fortune_feedback in ('잘 맞았어요', '조금 달랐어요', '전혀 달랐어요')),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- 5. chat_sessions: 제목, 저장 여부, 저장 시각, 남긴 한 줄 (사용자별)
create table public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text,
  saved boolean not null default false,
  saved_at timestamptz,
  summary_line text, -- 은하계의 "대화에서 남긴 한 줄"
  created_at timestamptz not null default now()
);
create index chat_sessions_user_id_idx on public.chat_sessions (user_id);

-- 6. chat_messages: 보낸 쪽, 내용 (세션별)
create table public.chat_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  sender text not null check (sender in ('bot', 'me')),
  content text not null,
  created_at timestamptz not null default now()
);
create index chat_messages_session_id_idx on public.chat_messages (session_id);

-- 7. feedback: 의견 유형, 내용, 답변 여부 (사용자별)
create table public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('불편해요', '제안해요', '좋았어요')),
  content text not null check (char_length(content) between 1 and 1000),
  wants_reply boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. notification_settings: 알림 켜기·끄기, 시간, 방해 금지 (사용자당 1개)
create table public.notification_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  fortune boolean not null default true,
  fortune_time time not null default '08:00',
  character_talk boolean not null default false,
  quiet_night boolean not null default true, -- 방해 금지 오후 9시~오전 8시
  personalize boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 권한: 로그인한 사용자에게 필요한 동작만 열기
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.saju to authenticated;
grant select, insert, update on public.characters to authenticated;
grant select, insert, update on public.daily_records to authenticated;
grant select, insert, update on public.chat_sessions to authenticated;
grant select, insert on public.chat_messages to authenticated;
grant insert on public.feedback to authenticated;
grant select, insert, update on public.notification_settings to authenticated;

-- RLS: 본인 행만 보고 쓰기
alter table public.profiles enable row level security;
alter table public.saju enable row level security;
alter table public.characters enable row level security;
alter table public.daily_records enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.feedback enable row level security;
alter table public.notification_settings enable row level security;

create policy "본인 행만" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "본인 행만" on public.saju for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 행만" on public.characters for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 행만" on public.daily_records for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 행만" on public.chat_sessions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 세션의 메시지만" on public.chat_messages for all to authenticated
  using (exists (
    select 1 from public.chat_sessions s
    where s.id = session_id and s.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.chat_sessions s
    where s.id = session_id and s.user_id = (select auth.uid())
  ));
create policy "본인 행만" on public.feedback for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 행만" on public.notification_settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
