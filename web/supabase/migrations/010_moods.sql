-- 조각 기분: 한 개(mood) → 최대 2개(moods). 기분 목록을 피그마 06-C 기준 6개로 바꿈
-- 기쁨 · 평온 · 보통 / 지침 · 불안 · 슬픔. 옛 값 차분함 → 평온, 설렘 → 기쁨

alter table public.daily_records add column moods text[] not null default '{}';

update public.daily_records
set moods = array[case mood when '차분함' then '평온' when '설렘' then '기쁨' else mood end]
where mood is not null;

alter table public.daily_records drop column mood;

alter table public.daily_records
  add constraint daily_records_moods check (
    cardinality(moods) <= 2
    and moods <@ array['기쁨', '평온', '보통', '지침', '불안', '슬픔']
    and (cardinality(moods) < 2 or moods[1] <> moods[2])
  );
