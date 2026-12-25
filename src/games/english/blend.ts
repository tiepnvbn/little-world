/**
 * Three-letter words a child can sound out (consonant, short vowel, consonant),
 * for the "Ghép âm" lesson: c-a-t → cat.
 */
export interface BlendWord {
  word: string;
  vi: string;
  emoji: string;
}

export const BLEND_WORDS: BlendWord[] = [
  { word: "cat", vi: "con mèo", emoji: "🐱" },
  { word: "dog", vi: "con chó", emoji: "🐶" },
  { word: "pig", vi: "con lợn", emoji: "🐷" },
  { word: "hen", vi: "con gà mái", emoji: "🐔" },
  { word: "fox", vi: "con cáo", emoji: "🦊" },
  { word: "bug", vi: "con bọ", emoji: "🐛" },
  { word: "hat", vi: "cái mũ", emoji: "🎩" },
  { word: "sun", vi: "mặt trời", emoji: "☀️" },
  { word: "bus", vi: "xe buýt", emoji: "🚌" },
  { word: "bed", vi: "cái giường", emoji: "🛏️" },
  { word: "cup", vi: "cái cốc", emoji: "☕" },
  { word: "box", vi: "cái hộp", emoji: "📦" },
  { word: "pen", vi: "cái bút", emoji: "🖊️" },
  { word: "web", vi: "mạng nhện", emoji: "🕸️" },
  { word: "bag", vi: "cái cặp", emoji: "🎒" },
  { word: "map", vi: "bản đồ", emoji: "🗺️" },
  { word: "leg", vi: "cái chân", emoji: "🦵" },
  { word: "van", vi: "xe van", emoji: "🚐" },
  { word: "nut", vi: "hạt dẻ", emoji: "🌰" },
  { word: "fan", vi: "cái quạt", emoji: "🪭" },
];

export const blendByWord = (word: string) => BLEND_WORDS.find((b) => b.word === word) ?? BLEND_WORDS[0];
