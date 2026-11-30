-- 부적을 피그마 「부적 확정」 14종으로 맞춤: 「오늘 하루 행운」(luck)·「자신감 충전」(confidence) 삭제
-- 이미 저장된 기록은 같은 십성 자리의 새 부적으로 바꾸고, 옛 부적 이름이 든 이유(fortune)는 지워 다시 만들게 함
update public.daily_records set talisman = 'happy', fortune = null where talisman = 'luck';
update public.daily_records set talisman = 'fresh', fortune = null where talisman = 'confidence';
