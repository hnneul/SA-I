// 15-A 프로필 사진: 비공개 버킷 avatars, 파일은 {내 id}/avatar.jpg 하나
export const AVATAR_BUCKET = "avatars";
export const avatarPathOf = (uid: string) => `${uid}/avatar.jpg`;
// avatar_updated_at 이 버전 → 사진이 바뀌면 주소도 바뀌어 캐시가 새로 받음
export const avatarUrlOf = (updatedAt: string | null) => (updatedAt ? `/api/users/me/avatar?v=${new Date(updatedAt).getTime()}` : null);
