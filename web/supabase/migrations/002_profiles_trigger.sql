-- auth.users가 만들어질 때 public.profiles도 함께 만들기
-- Supabase SQL Editor에서 직접 실행한다.

begin;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 트리거를 만들기 전에 가입한 사용자도 빠짐없이 채운다.
insert into public.profiles (id, name)
select
  users.id,
  nullif(users.raw_user_meta_data ->> 'name', '')
from auth.users as users
on conflict (id) do nothing;

commit;
