-- 사주 맵 보기 방식 기억 (03-H). null이면 처음이라 03-H에서 고름, 이후엔 고른 화면으로 바로 감
-- profiles 의 기존 grant(select·insert·update)·「본인 행만」 정책을 그대로 씀
alter table public.profiles
  add column saju_map_view text check (saju_map_view in ('easy', 'table'));
