-- 챗: 첫 대화부터 자동 저장 (피그마 07-B 「첫 대화 자동 저장」), 이름 바꾸기·삭제, 폴더
-- 저장 버튼 방식이 없어져 saved·saved_at 제거 (코드에서 쓰는 곳 없음)

-- 폴더 (피그마 07-B 폴더 만들기·이동·빈 폴더). API는 나중에
create table public.chat_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);
create index chat_folders_user_id_idx on public.chat_folders (user_id);

alter table public.chat_sessions
  drop column saved,
  drop column saved_at,
  add column folder_id uuid references public.chat_folders (id) on delete set null, -- 폴더를 지워도 대화는 남음
  add column updated_at timestamptz not null default now(), -- 마지막 대화 시각, 목록 정렬
  add column replying_at timestamptz; -- 답을 만드는 중이면 시각, 끝나면 null (같은 대화 중복 요청 방지)
create index chat_sessions_user_updated_idx on public.chat_sessions (user_id, updated_at desc);

alter table public.chat_messages
  add column crisis boolean not null default false, -- 위기 표현 → 이 답변 아래 상담 기관 카드
  add constraint chat_messages_content_len check (char_length(content) <= 2000);
create index chat_messages_created_idx on public.chat_messages (created_at); -- 하루 사용 한도 계산

grant delete on public.chat_sessions to authenticated;
grant delete on public.chat_messages to authenticated; -- 답 만들기 실패 시 보낸 메시지 되돌리기
grant select, insert, update, delete on public.chat_folders to authenticated;
alter table public.chat_folders enable row level security;
create policy "본인 행만" on public.chat_folders for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
