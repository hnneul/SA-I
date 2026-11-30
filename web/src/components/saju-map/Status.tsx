import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import CharacterImage from "@/components/CharacterImage";
import Header from "@/components/Header";
import { useAppState } from "@/lib/store";

// 사주 맵 상태 화면: 03-I 사주 계산 중 · 불러오기 실패

/** 03-I 사주 계산 중 (쉬운 버전은 아래 안내 문구까지, 전통표는 제목만) */
export function SajuLoading({ sub }: { sub?: string }) {
  return (
    <main className="flex min-h-dvh flex-col" aria-busy="true">
      <Header />
      <div className="flex flex-1 flex-col items-center px-5">
        <div className="relative mt-[22dvh] flex flex-col items-center">
          <div
            className="absolute -top-24 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(120,235,190,0.55) 0%, rgba(215,245,190,0.35) 40%, rgba(255,255,255,0) 70%)" }}
          />
          <Image src="/images/mascot/orb-ring.webp" alt="" width={120} height={120} className="relative w-[118px] animate-[float_2s_ease-in-out_infinite]" />
          <Image src="/images/icons/hands.webp" alt="" width={80} height={36} className="relative mt-4 w-[80px]" />
        </div>
        <h1 className="mt-16 text-[18px] font-bold">내 사주를 풀어 보고 있어요</h1>
        {sub && <p className="mt-2 text-[13px] text-ink-sub">{sub}</p>}
      </div>
    </main>
  );
}

/** 불러오기 실패 */
export function SajuError({ title, onRetry }: { title: string; onRetry: () => void }) {
  const { character } = useAppState();
  const router = useRouter();
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back onBack={() => router.back()} title={title} />
      <div className="flex flex-1 flex-col items-center px-5 pb-8">
        {character && <CharacterImage zodiac={character.zodiac} element={character.element} size={130} className="mt-[22dvh]" />}
        <h2 className="mt-5 text-[19px] font-bold">사주 맵을 불러오지 못했어요</h2>
        <p className="mt-1.5 text-center text-[14px] leading-[1.55] text-ink-sub">
          잠시 후 다시 불러와 주세요.
          <br />
          계속 안 되면 인터넷 연결을 확인해 주세요.
        </p>
        <Button className="mt-auto" onClick={onRetry}>
          다시 불러오기
        </Button>
      </div>
    </main>
  );
}
