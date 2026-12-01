-- 07-B 공감 → 안전 확인 → 도움 연결: 답변 아래에 붙는 단계 늘림
-- ask 생각 확인(선택지) · risk 위험 확인(선택지) · counsel 상담 카드 · emergency 긴급 카드 · victim 폭력 피해 카드
-- 기존 'self'는 상담 카드로 그대로 둠
alter table public.chat_messages drop constraint chat_messages_crisis_kind;
alter table public.chat_messages
  add constraint chat_messages_crisis_kind check (crisis in ('self', 'ask', 'risk', 'counsel', 'emergency', 'victim'));
