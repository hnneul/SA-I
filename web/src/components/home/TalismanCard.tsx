import Image from "next/image";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import { TALISMANS, type TalismanId } from "@/mocks/talisman";

type TalismanCardProps = {
  /** none: 사주 입력 전 · ready: 뽑기 전 · drawn: 뽑은 뒤 */
  state: "none" | "ready" | "drawn";
  talisman?: TalismanId;
  /** 오늘의 조각을 남겼으면 그 글 (Figma 06-B 부적 뽑은 후 · 조각 남김) */
  memo?: string;
};

const box = "flex min-h-[100px] items-center rounded-2xl border border-line/80 bg-white px-5 py-4 active:bg-gray-100";

// 홈의 오늘의 부적 카드
export default function TalismanCard({ state, talisman, memo }: TalismanCardProps) {
  if (state === "drawn" && talisman) {
    const t = TALISMANS[talisman];
    return (
      <Link href="/galaxy/memo" className={`${box} gap-3`}>
        <TalismanCardImage id={talisman} width={46} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-ink-sub">오늘의 부적 · {t.name}</p>
          <p className="mt-1 text-[16px] font-bold">{t.headline}</p>
          <p className="mt-1 truncate text-[13px] text-ink-sub">{memo || "오늘의 조각 남기러 가기"}</p>
        </div>
        <ChevronRightIcon className="h-5 w-5 text-ink-sub" />
      </Link>
    );
  }
  const none = state === "none";
  return (
    <Link href={none ? "/saju" : "/talisman"} className={box}>
      <div className="flex-1">
        <p className="text-[12px] text-ink-sub">오늘의 운세</p>
        <p className="mt-1 text-[16px] font-bold">{none ? "사주를 먼저 알려 주세요" : "오늘의 부적을 뽑아 볼까요?"}</p>
        <p className="mt-1 text-[13px] text-ink-sub">{none ? "사주를 입력하면 오늘의 부적이 열려요" : "내 오늘 운세에 꼭 맞는 부적을 골라 줘요"}</p>
      </div>
      <Image src="/images/talisman/machine.webp" alt="" width={56} height={64} className="w-[56px] mix-blend-multiply" />
    </Link>
  );
}
