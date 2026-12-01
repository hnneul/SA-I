-- 07-B 상담 연결 카드 종류: 자해·자살 위기(self) 외에 폭력 피해(victim) 추가
-- crisis boolean → text. 기존 true는 'self', false는 null
alter table public.chat_messages alter column crisis drop default;
alter table public.chat_messages alter column crisis drop not null;
alter table public.chat_messages alter column crisis type text using case when crisis then 'self' end;
alter table public.chat_messages
  add constraint chat_messages_crisis_kind check (crisis in ('self', 'victim'));
