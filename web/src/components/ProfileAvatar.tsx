import CharacterImage from "./CharacterImage";
import type { AppState } from "@/lib/store";

type ProfileAvatarProps = {
  /** 프로필 사진 주소 (없으면 캐릭터 이미지) */
  photo?: string | null;
  character: AppState["character"];
  /** 지름(px) */
  size: number;
};

// 동그란 프로필: 사진이 있으면 사진, 없으면 캐릭터 얼굴 (마이·프로필 수정)
export default function ProfileAvatar({ photo, character, size }: ProfileAvatarProps) {
  return (
    <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-white">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="프로필 사진" className="h-full w-full object-cover" />
      ) : (
        character && <CharacterImage zodiac={character.zodiac} element={character.element} size={size} avatar className="h-full w-full" />
      )}
    </span>
  );
}
