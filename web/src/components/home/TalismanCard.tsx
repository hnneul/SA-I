import Image from "next/image";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import TalismanCardImage from "@/components/talisman/TalismanCardImage";
import { TALISMANS, type TalismanId } from "@/mocks/talisman";
import { withSubject } from "@/lib/format";

type TalismanCardProps = {
  /** none: 사주 입력 전 · ready: 뽑기 전 · drawn: 뽑은 뒤 */
  state: "none" | "ready" | "drawn";
  characterName: string;
  talisman?: TalismanId;
};

const box = "flex min-h-[100px] items-center rounded-2xl border border-line/80 bg-white px-5 py-4 active:bg-gray-100";

// 홈의 오늘의 부적 카드
export default function TalismanCard({ state, characterName, talisman }: TalismanCardProps) {
  if (state === "drawn" && talisman) {
    const t = TALISMANS[talisman];
    return (
      <Link href="/fortune" className={`${box} gap-3`}>
        <TalismanCardImage id={talisman} width={46} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-ink-sub">오늘의 부적 · {t.name}</p>
          <p className="mt-1 text-[16px] font-bold">{t.headline}</p>
          <p className="mt-1 text-[13px] text-ink-sub">운세 자세히 보기</p>
        </div>
        <ChevronRightIcon className="h-5 w-5 text-ink-sub" />
      </Link>
    );
  }
  const none = state === "none";
  return (
    <Link href={none ? "/saju" : "/talisman"} className={box}>
      <div className="flex-1">
        <p className="text-[12px] text-ink-sub">오늘의 부적</p>
        <p className="mt-1 text-[16px] font-bold">{none ? "사주를 먼저 알려 주세요" : "오늘의 부적을 뽑아 볼까요?"}</p>
        <p className="mt-1 text-[13px] text-ink-sub">{none ? "사주를 입력하면 오늘의 부적이 열려요" : `하루 한 번, ${withSubject(characterName)} 내 사주로 골라 줘요`}</p>
      </div>
      <Image src="/images/talisman/machine.webp" alt="" width={56} height={64} className="w-[56px] mix-blend-multiply" />
    </Link>
  );
}
