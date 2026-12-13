import type { AgeGroup, CategoryId, GameDefinition } from "./types";

export const CATEGORY_LABELS: Record<CategoryId, { label: string; icon: string }> = {
  logic: { label: "Tư duy", icon: "🧩" },
  math: { label: "Toán học", icon: "🔢" },
  language: { label: "Ngôn ngữ", icon: "🗣️" },
  creative: { label: "Sáng tạo", icon: "🎨" },
  world: { label: "Khám phá", icon: "🌍" },
  music: { label: "Âm nhạc", icon: "🎵" },
  memory: { label: "Ghi nhớ", icon: "🧠" },
};

/**
 * Game registry. To add a game: add its metadata here and its component in
 * `loaders.ts`. Order here is the default order on the home screen.
 */
export const GAMES: GameDefinition[] = [
  {
    id: "animal-sounds",
    title: "Tiếng kêu con vật",
    en: { title: "Animal Sounds" },
    icon: "🐶",
    theme: { bg: "#FFE4D6", accent: "#FF8A5B" },
    minAge: 2,
    maxAge: 4,
    categories: ["world", "language"],
  },
  {
    id: "color-matching",
    title: "Ghép màu",
    en: { title: "Color Match" },
    icon: "🎈",
    theme: { bg: "#E3F0FF", accent: "#4D8DF7" },
    minAge: 2,
    maxAge: 4,
    categories: ["logic", "world"],
  },
  {
    id: "counting",
    title: "Đếm số vui",
    en: { title: "Fun Counting" },
    icon: "🍎",
    theme: { bg: "#FFF6CC", accent: "#F2B705" },
    minAge: 3,
    maxAge: 5,
    categories: ["math"],
  },
  {
    id: "shape-puzzle",
    title: "Ghép hình",
    en: { title: "Shape Puzzle" },
    icon: "🔺",
    theme: { bg: "#E2F7E8", accent: "#3FB466" },
    minAge: 3,
    maxAge: 5,
    categories: ["logic", "memory"],
  },
  {
    id: "missing-part",
    title: "Ghép phần còn thiếu",
    en: { title: "Missing Slice" },
    icon: "🍕",
    theme: { bg: "#FFF1DB", accent: "#F08C2E" },
    minAge: 2,
    maxAge: 5,
    categories: ["logic", "math"],
  },
  {
    id: "two-halves",
    title: "Ghép hai nửa",
    en: { title: "Two Halves" },
    icon: "🍎",
    theme: { bg: "#FDE7E7", accent: "#E25555" },
    minAge: 2,
    maxAge: 5,
    categories: ["logic", "world"],
  },
  {
    id: "missing-piece",
    title: "Mảnh ghép còn thiếu",
    en: { title: "Missing Piece" },
    icon: "🧩",
    theme: { bg: "#E6F4FF", accent: "#2F86D6" },
    minAge: 3,
    maxAge: 5,
    categories: ["logic", "memory"],
  },
  {
    id: "drawing",
    title: "Vẽ phép thuật",
    en: { title: "Magic Drawing" },
    icon: "🖍️",
    theme: { bg: "#F1E6FF", accent: "#9B5DE5" },
    minAge: 2,
    maxAge: 5,
    categories: ["creative"],
  },
  {
    id: "abc",
    kind: "lesson",
    title: "Bảng chữ cái",
    en: { title: "ABC Letters" },
    icon: "🔤",
    theme: { bg: "#FFE9F3", accent: "#E8508F" },
    minAge: 3,
    maxAge: 5,
    categories: ["language"],
  },
  {
    id: "find-letter",
    kind: "lesson",
    title: "Tìm chữ cái",
    en: { title: "Find the Letter" },
    icon: "🔎",
    theme: { bg: "#E0F7F4", accent: "#14A08E" },
    minAge: 3,
    maxAge: 5,
    categories: ["language", "memory"],
  },
  {
    id: "words",
    kind: "lesson",
    title: "Thẻ từ vựng",
    en: { title: "Word Cards" },
    icon: "🃏",
    theme: { bg: "#FFF1DB", accent: "#F08A24" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "word-quiz",
    kind: "lesson",
    title: "Nghe và chọn hình",
    en: { title: "Listen and Find" },
    icon: "👂",
    theme: { bg: "#E8EDFF", accent: "#5B6CF0" },
    minAge: 3,
    maxAge: 5,
    categories: ["language", "memory"],
  },
  {
    id: "blending",
    kind: "lesson",
    title: "Ghép âm",
    en: { title: "Sound It Out" },
    icon: "🧱",
    theme: { bg: "#E6F6E9", accent: "#2E9E57" },
    minAge: 4,
    maxAge: 5,
    categories: ["language", "logic"],
  },
  {
    id: "songs",
    kind: "lesson",
    title: "Hát cùng bé",
    en: { title: "Sing Along" },
    icon: "🎵",
    theme: { bg: "#FDE7F0", accent: "#D94C8A" },
    minAge: 2,
    maxAge: 5,
    categories: ["music", "language"],
  },
];

/** Title in the language the child sees (bilingual mode keeps Vietnamese). */
export function gameTitle(game: GameDefinition, lang: "vi" | "en"): string {
  return lang === "en" ? game.en.title : game.title;
}

export function getGame(id: string): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id);
}

export function isRecommended(game: GameDefinition, age: AgeGroup): boolean {
  return age >= game.minAge && age <= game.maxAge;
}

/** Recommended games first, keeping registry order otherwise. Nothing is hidden. */
export function sortForAge(games: GameDefinition[], age: AgeGroup): GameDefinition[] {
  return [...games].sort(
    (a, b) => Number(isRecommended(b, age)) - Number(isRecommended(a, age)),
  );
}
