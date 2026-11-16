import Image from "next/image";
import { characterImagePath, type Element } from "@/lib/characterAssets";
import { ZODIAC_LABEL, type Zodiac } from "@/lib/characters";

type CharacterImageProps = {
  zodiac: Zodiac;
  element: Element;
  /** 가로 크기(px). 이미지 비율은 4:5 */
  size?: number;
  className?: string;
  priority?: boolean;
  /** 작은 동그란 프로필용: 위쪽(얼굴)을 채워서 보여줌 */
  avatar?: boolean;
};

// 캐릭터 정지 이미지 (움직이지 않아도 되는 곳: 프로필, 대화 아바타, 사주 맵 등)
// 경로: /images/characters/{element}/{zodiac}.webp
// 움직이는 캐릭터는 CharacterRive, 홈 방은 HomeRoom 사용
export default function CharacterImage({
  zodiac,
  element,
  size = 160,
  className = "",
  priority = false,
  avatar = false,
}: CharacterImageProps) {
  const image = (
    <Image
      src={characterImagePath(element, zodiac)}
      alt={`${ZODIAC_LABEL[zodiac]} 캐릭터`}
      width={size}
      height={Math.round(size * 1.25)}
      priority={priority}
      className={avatar ? "h-full w-full origin-[50%_30%] scale-[1.4] object-cover" : `object-contain ${className}`}
    />
  );
  if (!avatar) return image;
  // 이미지에 위아래 여백이 있어서, 동그라미 안에서는 얼굴 쪽을 확대해서 보여줌
  return <span className={`block shrink-0 overflow-hidden rounded-full ${className}`}>{image}</span>;
}
