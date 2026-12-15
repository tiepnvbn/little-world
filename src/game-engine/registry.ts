import type { DomainId, AgeGroup, CategoryId, GameDefinition } from "./types";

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
    bestAge: [2, 2],
    domain: "language",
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
    bestAge: [2, 3],
    domain: "thinking",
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
    bestAge: [4, 4],
    domain: "thinking",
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
    bestAge: [3, 4],
    domain: "thinking",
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
    bestAge: [3, 3],
    domain: "thinking",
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
    bestAge: [2, 3],
    domain: "thinking",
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
    bestAge: [4, 4],
    domain: "thinking",
    categories: ["logic", "memory"],
  },
  {
    id: "memory",
    title: "Lật thẻ tìm cặp",
    en: { title: "Memory Match" },
    icon: "🃏",
    theme: { bg: "#F1E8FF", accent: "#9B5DE5" },
    minAge: 2,
    maxAge: 5,
    bestAge: [3, 4],
    domain: "thinking",
    categories: ["memory", "logic"],
  },
  {
    id: "pattern",
    title: "Tìm quy luật",
    en: { title: "What Comes Next?" },
    icon: "🔁",
    theme: { bg: "#DDF7F2", accent: "#14B8A6" },
    minAge: 3,
    maxAge: 5,
    bestAge: [4, 5],
    domain: "thinking",
    categories: ["logic", "math"],
  },
  {
    id: "shadow",
    title: "Ghép bóng",
    en: { title: "Shadow Match" },
    icon: "🌑",
    theme: { bg: "#E9EEF5", accent: "#475569" },
    minAge: 2,
    maxAge: 5,
    bestAge: [2, 3],
    domain: "thinking",
    categories: ["logic", "world"],
  },
  {
    id: "sorting",
    title: "Phân loại",
    en: { title: "Sort It Out" },
    icon: "🧺",
    theme: { bg: "#E2F7E8", accent: "#3FB466" },
    minAge: 2,
    maxAge: 5,
    bestAge: [3, 3],
    domain: "thinking",
    categories: ["logic", "world", "language"],
  },
  {
    id: "tracing",
    title: "Tô nét chữ số",
    en: { title: "Trace It" },
    icon: "✏️",
    theme: { bg: "#FFF1DC", accent: "#F08A24" },
    minAge: 3,
    maxAge: 5,
    bestAge: [4, 5],
    domain: "movement",
    categories: ["language", "math"],
  },
  {
    id: "odd-one",
    title: "Tìm hình khác nhóm",
    en: { title: "Odd One Out" },
    icon: "🔎",
    theme: { bg: "#FDE8E1", accent: "#E4572E" },
    minAge: 3,
    maxAge: 5,
    bestAge: [4, 4],
    domain: "thinking",
    categories: ["logic", "world"],
  },
  {
    id: "compare",
    title: "To hay nhỏ",
    en: { title: "Big or Small" },
    icon: "🐘",
    theme: { bg: "#E3F0FC", accent: "#2E86DE" },
    minAge: 2,
    maxAge: 5,
    bestAge: [2, 4],
    domain: "thinking",
    categories: ["math", "logic"],
  },
  {
    id: "feelings",
    title: "Cảm xúc của bé",
    en: { title: "Feelings" },
    icon: "😊",
    theme: { bg: "#FFF6D6", accent: "#E0A800" },
    minAge: 2,
    maxAge: 5,
    bestAge: [3, 4],
    domain: "feelings",
    categories: ["world", "language"],
  },
  {
    id: "xylophone",
    title: "Đàn cầu vồng",
    en: { title: "Rainbow Xylophone" },
    icon: "🎶",
    theme: { bg: "#F1E8FF", accent: "#8B5CF6" },
    minAge: 2,
    maxAge: 5,
    bestAge: [2, 5],
    domain: "arts",
    categories: ["music", "creative"],
  },
  {
    id: "dots",
    title: "Nối điểm",
    en: { title: "Connect the Dots" },
    icon: "✨",
    theme: { bg: "#E0F2FE", accent: "#0EA5E9" },
    minAge: 3,
    maxAge: 5,
    bestAge: [4, 5],
    domain: "movement",
    categories: ["math", "logic"],
  },
  {
    id: "drawing",
    title: "Vẽ phép thuật",
    en: { title: "Magic Drawing" },
    icon: "🖍️",
    theme: { bg: "#F1E6FF", accent: "#9B5DE5" },
    minAge: 2,
    maxAge: 5,
    bestAge: [2, 5],
    domain: "arts",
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
    bestAge: [4, 5],
    domain: "language",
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
    bestAge: [4, 5],
    domain: "language",
    categories: ["language", "memory"],
  },
  {
    id: "body-parts",
    kind: "lesson",
    title: "Cơ thể của bé",
    en: { title: "My Body" },
    icon: "🧒",
    theme: { bg: "#FFF0E0", accent: "#F28C38" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "home-rooms",
    kind: "lesson",
    title: "Đồ vật trong nhà",
    en: { title: "My Home" },
    icon: "🏠",
    theme: { bg: "#E8F5E9", accent: "#43A047" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "home-day",
    kind: "lesson",
    title: "Một ngày ở nhà",
    en: { title: "A Day at Home" },
    icon: "🌞",
    theme: { bg: "#FFF8E1", accent: "#F9A825" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "supermarket",
    kind: "lesson",
    title: "Đi siêu thị",
    en: { title: "At the Supermarket" },
    icon: "🛒",
    theme: { bg: "#FFF3E0", accent: "#EF6C00" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "kindergarten",
    kind: "lesson",
    title: "Trường mầm non",
    en: { title: "Kindergarten" },
    icon: "🏫",
    theme: { bg: "#E3F2FD", accent: "#1E88E5" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "school-day",
    kind: "lesson",
    title: "Một ngày ở trường",
    en: { title: "A Day at School" },
    icon: "🎒",
    theme: { bg: "#E8EAF6", accent: "#3949AB" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "park",
    kind: "lesson",
    title: "Công viên",
    en: { title: "The Park" },
    icon: "🌳",
    theme: { bg: "#F1F8E9", accent: "#7CB342" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "park-day",
    kind: "lesson",
    title: "Một ngày ở công viên",
    en: { title: "A Day at the Park" },
    icon: "🧺",
    theme: { bg: "#F9FBE7", accent: "#9E9D24" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "clinic",
    kind: "lesson",
    title: "Phòng khám",
    en: { title: "The Doctor" },
    icon: "🩺",
    theme: { bg: "#FCE4EC", accent: "#D81B60" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "doctor-visit",
    kind: "lesson",
    title: "Đi khám bác sĩ",
    en: { title: "A Visit to the Doctor" },
    icon: "👩‍⚕️",
    theme: { bg: "#F3E5F5", accent: "#8E24AA" },
    minAge: 2,
    maxAge: 5,
    categories: ["language", "world"],
  },
  {
    id: "shopping-trip",
    kind: "lesson",
    title: "Đi siêu thị cùng mẹ",
    en: { title: "Shopping with Mum" },
    icon: "🛍️",
    theme: { bg: "#FCE4EC", accent: "#D81B60" },
    minAge: 3,
    maxAge: 5,
    categories: ["language", "world", "math"],
  },
];

/** Title in the language the child sees (bilingual mode keeps Vietnamese). */
export function gameTitle(game: GameDefinition, lang: "vi" | "en"): string {
  return lang === "en" ? game.en.title : game.title;
}

export function getGame(id: string): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id);
}

/** The child's age is within the ages that can play it. */
export function isRecommended(game: GameDefinition, age: AgeGroup): boolean {
  return age >= game.minAge && age <= game.maxAge;
}

/** The child's age is one the game suits best. */
export function isBestAge(game: GameDefinition, age: AgeGroup): boolean {
  const [lo, hi] = game.bestAge ?? [game.minAge, game.maxAge];
  return age >= lo && age <= hi;
}

/** 2 = best age, 1 = can play, 0 = outside its ages. */
export const ageFit = (game: GameDefinition, age: AgeGroup) => (isBestAge(game, age) && isRecommended(game, age) ? 2 : isRecommended(game, age) ? 1 : 0);

/** Best-age games first, then playable ones, then the rest, keeping registry order otherwise. Nothing is hidden. */
export function sortForAge(games: GameDefinition[], age: AgeGroup): GameDefinition[] {
  return [...games].sort((a, b) => ageFit(b, age) - ageFit(a, age));
}

export interface Domain {
  id: DomainId;
  icon: string;
  vi: string;
  en: string;
}

/** Home screen rows, in order. */
export const DOMAINS: Domain[] = [
  { id: "thinking", icon: "🧠", vi: "Tư duy và nhận biết", en: "Thinking" },
  { id: "language", icon: "🗣️", vi: "Ngôn ngữ", en: "Words" },
  { id: "movement", icon: "✋", vi: "Vận động", en: "Moving" },
  { id: "feelings", icon: "❤️", vi: "Cảm xúc và ứng xử", en: "Feelings" },
  { id: "arts", icon: "🎨", vi: "Âm nhạc và vẽ", en: "Music and art" },
];

/** Games of one area for the child: best fit first; games outside their ages last, or left out when `hideOutOfAge`. */
export function domainGames(games: GameDefinition[], domain: DomainId, age: AgeGroup, hideOutOfAge = false): GameDefinition[] {
  return sortForAge(
    games.filter((g) => g.domain === domain && (!hideOutOfAge || isRecommended(g, age))),
    age,
  );
}
