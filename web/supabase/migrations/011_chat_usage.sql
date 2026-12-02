-- 챗 하루 사용량: 대화·메시지를 지워도 줄지 않게 따로 셈 (전에는 남은 메시지 수로 세서 지우면 한도가 풀림)
-- 사용자는 읽기만 가능, 올리기는 count_chat() 으로만. 날짜는 한국 날짜

create table public.chat_usage (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);

grant select on public.chat_usage to authenticated;
alter table public.chat_usage enable row level security;
create policy "본인 행만" on public.chat_usage for select to authenticated
  using (user_id = (select auth.uid()));

-- 답을 받은 뒤 1 올림. 올린 뒤 오늘 횟수를 돌려줌
create function public.count_chat() returns int
language sql security definer set search_path = '' as $$
  insert into public.chat_usage (user_id, day, count)
  values (auth.uid(), (now() at time zone 'Asia/Seoul')::date, 1)
  on conflict (user_id, day) do update set count = public.chat_usage.count + 1
  returning count;
$$;
revoke execute on function public.count_chat() from public, anon;
grant execute on function public.count_chat() to authenticated;
