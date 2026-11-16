import Image from "next/image";
import { talismanImage, TALISMANS, type TalismanId } from "@/mocks/talisman";

type Props = {
  id: TalismanId;
  /** 가로 크기(px). 세로는 그림 비율(약 2:3)을 따름 */
  width: number;
  /** 뒤에 노란 빛 */
  glow?: boolean;
  priority?: boolean;
  className?: string;
};

// 부적 카드 그림 (16종)
export default function TalismanCardImage({ id, width, glow = false, priority = false, className = "" }: Props) {
  const height = Math.round(width * 1.53);
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width, height }}>
      {glow && (
        <div
          className="absolute -inset-16 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,214,120,0.6) 0%, rgba(255,230,170,0.35) 40%, rgba(255,255,255,0) 70%)" }}
        />
      )}
      <Image src={talismanImage(id)} alt={`${TALISMANS[id].name} 부적`} fill priority={priority} sizes={`${width}px`} className="relative object-contain" />
    </div>
  );
}
