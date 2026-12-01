-- 15-G 회원 탈퇴: 로그인한 본인 계정만 지움. 나머지 테이블은 on delete cascade로 함께 지워짐
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
