-- AI로 만든 문구(daily_records.fortune, saju.map)를 사용자가 직접 지우거나 바꿔서 AI를 다시 부르게 하지 못하게 막음
-- 서버 API도 사용자 세션(authenticated)으로 쓰므로, 서버가 정상적으로 바꾸는 경우만 통과시키고 나머지는 이전 값을 그대로 둠
-- SQL Editor(postgres)에서 직접 고치는 건 막지 않음

-- 오늘의 운세: 한 번 저장되면 바뀌지 않음 (서버는 fortune 이 null 일 때만 씀)
create function public.keep_fortune() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user = 'authenticated' and old.fortune is not null then
    new.fortune := old.fortune;
  end if;
  return new;
end $$;

create trigger keep_fortune before update on public.daily_records
  for each row execute function public.keep_fortune();

-- 사주 맵 문구: 아래 경우만 바뀜
-- ① 생년월일·시간·성별·태어난 곳 등 사주 정보가 바뀜 (서버가 map 을 null 로 비움)
-- ② 저장된 문구가 없음 ③ 저장된 문구가 지난달 것 (한국 날짜 기준, 달마다 새로 만듦)
create function public.keep_saju_map() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user = 'authenticated'
    and new.map is distinct from old.map
    and (new.birth_year, new.birth_month, new.birth_day, new.calendar, new.leap_month, new.birth_time, new.gender, new.birth_place)
      is not distinct from (old.birth_year, old.birth_month, old.birth_day, old.calendar, old.leap_month, old.birth_time, old.gender, old.birth_place)
    and old.map is not null
    and old.map ->> 'month' >= to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM') then
    new.map := old.map;
  end if;
  return new;
end $$;

create trigger keep_saju_map before update on public.saju
  for each row execute function public.keep_saju_map();
