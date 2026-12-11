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
    intro: "Nghe tiếng kêu và tìm con vật nhé!",
    icon: "🐶",
    theme: { bg: "#FFE4D6", accent: "#FF8A5B" },
    minAge: 2,
    maxAge: 4,
    categories: ["world", "language"],
  },
  {
    id: "color-matching",
    title: "Ghép màu",
    intro: "Bỏ đồ vật vào giỏ cùng màu nhé!",
    icon: "🎈",
    theme: { bg: "#E3F0FF", accent: "#4D8DF7" },
    minAge: 2,
    maxAge: 4,
    categories: ["logic", "world"],
  },
  {
    id: "counting",
    title: "Đếm số vui",
    intro: "Mình cùng đếm nào!",
    icon: "🍎",
    theme: { bg: "#FFF6CC", accent: "#F2B705" },
    minAge: 3,
    maxAge: 5,
    categories: ["math"],
  },
  {
    id: "shape-puzzle",
    title: "Ghép hình",
    intro: "Kéo hình vào đúng chỗ nhé!",
    icon: "🔺",
    theme: { bg: "#E2F7E8", accent: "#3FB466" },
    minAge: 3,
    maxAge: 5,
    categories: ["logic", "memory"],
  },
  {
    id: "drawing",
    title: "Vẽ phép thuật",
    intro: "Mình cùng vẽ và tô màu nào!",
    icon: "🖍️",
    theme: { bg: "#F1E6FF", accent: "#9B5DE5" },
    minAge: 2,
    maxAge: 5,
    categories: ["creative"],
  },
];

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
