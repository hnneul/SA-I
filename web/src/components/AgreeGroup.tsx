"use client";

import { useState } from "react";
import BottomSheet from "./BottomSheet";
import Checkbox from "./Checkbox";
import { CloseIcon } from "./icons";
import { LegalBody, type LegalType } from "./legal/LegalDocView";
import { LEGAL } from "@/content/legal";

export type Agreements = { age: boolean; terms: boolean; privacy: boolean; marketing: boolean };

export const EMPTY_AGREEMENTS: Agreements = { age: false, terms: false, privacy: false, marketing: false };

/** 필수 항목(만 14세 이상 · 이용약관 · 개인정보 수집·이용)에 모두 동의했는지 */
export const agreedRequired = (a: Agreements) => a.age && a.terms && a.privacy;

type AgreeGroupProps = {
  value: Agreements;
  onChange: (value: Agreements) => void;
};

const ITEMS: { key: keyof Agreements; label: string; doc?: LegalType }[] = [
  { key: "age", label: "[필수] 만 14세 이상이에요" },
  { key: "terms", label: "[필수] 서비스 이용약관", doc: "service" },
  { key: "privacy", label: "[필수] 개인정보 수집·이용", doc: "collect" },
  { key: "marketing", label: "[선택] 이벤트와 서비스 소식 받기", doc: "marketing" },
];

// 회원가입 약관 동의 (전체 동의 / 필수 3개 / 선택 1개). "보기"를 누르면 그 자리에서 전문을 보여 줌
export default function AgreeGroup({ value, onChange }: AgreeGroupProps) {
  const [doc, setDoc] = useState<LegalType | null>(null);
  const all = ITEMS.every((i) => value[i.key]);
  return (
    <div>
      <Checkbox bold checked={all} onChange={(c) => onChange({ age: c, terms: c, privacy: c, marketing: c })}>
        전체 동의
      </Checkbox>
      <div className="my-3 h-px bg-line/70" />
      <div className="space-y-3">
        {ITEMS.map((i) => (
          <div key={i.key} className="flex items-center">
            <Checkbox className="flex-1" checked={value[i.key]} onChange={(c) => onChange({ ...value, [i.key]: c })}>
              {i.label}
            </Checkbox>
            {i.doc && (
              <button type="button" onClick={() => setDoc(i.doc!)} className="shrink-0 px-1 text-[12px] text-ink-muted underline underline-offset-2">
                보기
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] leading-5 text-ink-muted">만 14세 미만은 가입할 수 없어요. 개인정보 처리방침은 마이 › 약관 및 정책에서 볼 수 있어요.</p>

      <BottomSheet open={!!doc} onClose={() => setDoc(null)}>
        {doc && (
          <div className="max-h-[70dvh] overflow-y-auto">
            <div className="flex items-center">
              <h2 className="flex-1 text-[17px] font-bold">{LEGAL[doc].title}</h2>
              <button type="button" aria-label="닫기" onClick={() => setDoc(null)}>
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            <p className="mt-1 text-sm text-ink-muted">시행일 {LEGAL[doc].effective}</p>
            <div className="mt-6 -mx-2 space-y-6">
              <LegalBody type={doc} />
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
