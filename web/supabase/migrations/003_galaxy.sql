-- 은하계 별자리: 사용자가 달마다 십이지신 별자리 하나를 고름 (피그마 09 · 별자리 선택)
-- 그 달 별자리를 고르기 전에는 부적을 은하계에 저장할 수 없음. 고른 뒤에는 바꾸지 않음

create table public.constellations (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'), -- 한국 시간 기준 'YYYY-MM'
  zodiac text not null check (zodiac in (
    'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
    'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'
  )),
  created_at timestamptz not null default now(),
  primary key (user_id, month)
);

grant select, insert on public.constellations to authenticated;
alter table public.constellations enable row level security;
create policy "본인 행만" on public.constellations for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 조각 메모: 화면 기준 100자
alter table public.daily_records
  add constraint daily_records_memo_len check (char_length(memo) <= 100);
