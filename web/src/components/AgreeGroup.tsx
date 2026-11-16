"use client";

import Checkbox from "./Checkbox";

export type Agreements = { required: boolean; marketing: boolean };

type AgreeGroupProps = {
  value: Agreements;
  onChange: (value: Agreements) => void;
};

// 회원가입 약관 동의 (전체 동의 / 필수 / 선택)
export default function AgreeGroup({ value, onChange }: AgreeGroupProps) {
  const all = value.required && value.marketing;
  return (
    <div>
      <Checkbox bold checked={all} onChange={(c) => onChange({ required: c, marketing: c })}>
        전체 동의
      </Checkbox>
      <div className="my-3 h-px bg-line/70" />
      <div className="space-y-3">
        <Checkbox checked={value.required} onChange={(c) => onChange({ ...value, required: c })}>
          [필수] 이용약관 · 개인정보 처리방침
        </Checkbox>
        <Checkbox checked={value.marketing} onChange={(c) => onChange({ ...value, marketing: c })}>
          [선택] 이벤트와 서비스 소식 받기
        </Checkbox>
      </div>
    </div>
  );
}
