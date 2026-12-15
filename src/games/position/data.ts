export interface Spot {
  id: "on" | "under" | "in" | "next";
  vi: string;
  en: string;
}

export interface Thing {
  id: string;
  emoji: string;
  vi: string;
  en: string;
}

/** Where things can be. "Next to" is used instead of "outside", which "on" and "under" also are. */
export const SPOTS: Spot[] = [
  { id: "on", vi: "trên", en: "on" },
  { id: "under", vi: "dưới", en: "under" },
  { id: "in", vi: "trong", en: "in" },
  { id: "next", vi: "bên cạnh", en: "next to" },
];

/** Each little friend always goes with the same holder, so every line is a fixed clip. Unicode 6–11 emojis. */
export const FRIENDS: { thing: Thing; holder: Thing }[] = [
  { thing: { id: "cat", emoji: "🐱", vi: "bạn mèo", en: "cat" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
  { thing: { id: "teddy", emoji: "🧸", vi: "gấu bông", en: "teddy bear" }, holder: { id: "basket", emoji: "🧺", vi: "cái giỏ", en: "basket" } },
  { thing: { id: "ball", emoji: "⚽", vi: "quả bóng", en: "ball" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
  { thing: { id: "puppy", emoji: "🐶", vi: "bạn cún", en: "puppy" }, holder: { id: "basket", emoji: "🧺", vi: "cái giỏ", en: "basket" } },
  { thing: { id: "bunny", emoji: "🐰", vi: "bạn thỏ", en: "bunny" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
  { thing: { id: "frog", emoji: "🐸", vi: "bạn ếch", en: "frog" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
  { thing: { id: "chick", emoji: "🐥", vi: "bạn gà con", en: "chick" }, holder: { id: "basket", emoji: "🧺", vi: "cái giỏ", en: "basket" } },
  { thing: { id: "apple", emoji: "🍎", vi: "quả táo", en: "apple" }, holder: { id: "basket", emoji: "🧺", vi: "cái giỏ", en: "basket" } },
  { thing: { id: "car", emoji: "🚗", vi: "ô tô đồ chơi", en: "toy car" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
  { thing: { id: "panda", emoji: "🐼", vi: "bạn gấu trúc", en: "panda" }, holder: { id: "box", emoji: "📦", vi: "cái hộp", en: "box" } },
];

export const spotById = (id: string) => SPOTS.find((s) => s.id === id)!;
export const friendById = (id: string) => FRIENDS.find((f) => f.thing.id === id)!;
