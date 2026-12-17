// Characters a student can pick as their profile picture ("char:<id>" in progress.avatarUrl).
// Art comes from ChatGPT (public/mascots, public/game-art); UserAvatar draws it on a soft mint disc.
export interface CharacterAvatar {
  id: string;
  name: string;
  src: string;
  group: "Cá voi SmartStudy" | "Linh thú trưởng thành" | "Nhân vật trò chơi";
}

export const CHARACTER_AVATARS: CharacterAvatar[] = [
  { id: "whale-hello", name: "Cá voi chào bạn", src: "/mascots/whale/hello.webp", group: "Cá voi SmartStudy" },
  { id: "whale-great", name: "Cá voi tốt nghiệp", src: "/mascots/whale/great.webp", group: "Cá voi SmartStudy" },
  { id: "whale-thinking", name: "Cá voi suy nghĩ", src: "/mascots/whale/thinking.webp", group: "Cá voi SmartStudy" },
  { id: "whale-rest", name: "Cá voi thư giãn", src: "/mascots/whale/rest.webp", group: "Cá voi SmartStudy" },
  { id: "cat-4", name: "Mèo hoàng gia", src: "/mascots/pets/cat-4.webp", group: "Linh thú trưởng thành" },
  { id: "dino-4", name: "Rồng ngọc", src: "/mascots/pets/dino-4.webp", group: "Linh thú trưởng thành" },
  { id: "fox-4", name: "Cáo thiên hà", src: "/mascots/pets/fox-4.webp", group: "Linh thú trưởng thành" },
  { id: "bear-4", name: "Gấu tuyết", src: "/mascots/pets/bear-4.webp", group: "Linh thú trưởng thành" },
  { id: "star-4", name: "Sao phù thủy", src: "/mascots/pets/star-4.webp", group: "Linh thú trưởng thành" },
  { id: "lion-4", name: "Sư tử vua", src: "/mascots/pets/lion-4.webp", group: "Linh thú trưởng thành" },
  { id: "fox-prof", name: "Giáo sư Cáo", src: "/game-art/fox-academy/giao-su-cao.webp", group: "Nhân vật trò chơi" },
  { id: "nib", name: "Thủ thư Nib", src: "/game-art/ink-siege/thu-thu-nib.webp", group: "Nhân vật trò chơi" },
  { id: "rong-lua", name: "Rồng Lửa", src: "/game-art/dragon-kingdom/rong-lua.webp", group: "Nhân vật trò chơi" },
  { id: "hoc-sinh", name: "Bạn học sinh", src: "/game-art/english-pop/ban-hoc-sinh.webp", group: "Nhân vật trò chơi" },
  { id: "ban-boi", name: "Bạn bơi lội", src: "/game-art/pool-party/ban-boi.webp", group: "Nhân vật trò chơi" },
  { id: "captain", name: "Thuyền trưởng", src: "/game-art/pirate-treasure/thuyen-truong.webp", group: "Nhân vật trò chơi" },
  { id: "lu-lan", name: "Quái Lú Lẫn", src: "/game-art/tower-defense/quai-lu-lan.webp", group: "Nhân vật trò chơi" },
  { id: "quen-bai", name: "Trùm Quên Bài", src: "/game-art/tower-defense/trum-quen-bai.webp", group: "Nhân vật trò chơi" },
];

export const CHAR_AVATAR_PREFIX = "char:";
export const getCharacterAvatar = (avatarUrl?: string | null) =>
  avatarUrl && avatarUrl.startsWith(CHAR_AVATAR_PREFIX)
    ? CHARACTER_AVATARS.find((c) => c.id === avatarUrl.slice(CHAR_AVATAR_PREFIX.length)) ?? null
    : null;
