import type { AgeGroup } from "@/game-engine/types";
import { ROOMS, type VocabWord } from "@/games/vocab/words";

/**
 * "A Day at Home": mum talks the child through a day, from waking up to
 * bedtime, room by room. Each step asks for one thing in the room ("Where is
 * your toothbrush?"); the child taps it in the 3D room. The day starts and
 * ends with a short reply the child picks ("Good morning, Mum!").
 * Pure data and rules, no React.
 */

export interface DayStep {
  id: string;
  /** Room id from ROOMS (and ROOM_BUILDERS). */
  room: string;
  /** Word id of the thing to tap. */
  word: string;
  /** Mum's line, in English. */
  en: string;
  /** The same moment in Vietnamese (said in Vietnamese and bilingual modes). */
  vi: string;
  /** Short enough for 2–3 year olds. */
  easy: boolean;
}

export const DAY: DayStep[] = [
  { id: "hug", room: "bedroom", word: "teddy-bear", en: "Good morning! Give your teddy bear a big hug.", vi: "Chào buổi sáng! Bé ôm gấu bông một cái nào.", easy: true },
  { id: "bed", room: "bedroom", word: "blanket", en: "Let's make the bed. Fold the blanket!", vi: "Mình dọn giường nhé. Bé gấp chăn nào.", easy: false },
  { id: "teeth", room: "bathroom", word: "toothbrush", en: "Time to brush your teeth! Where is your toothbrush?", vi: "Đến giờ đánh răng rồi! Bàn chải của bé đâu nhỉ?", easy: true },
  { id: "face", room: "bathroom", word: "towel", en: "Wash your face, then dry it with the towel.", vi: "Rửa mặt xong, bé lau mặt bằng khăn nhé.", easy: false },
  { id: "milk", room: "kitchen", word: "cup", en: "Breakfast time! Get a cup for your milk.", vi: "Đến giờ ăn sáng! Bé lấy cái cốc để uống sữa nhé.", easy: true },
  { id: "spoon", room: "kitchen", word: "spoon", en: "And a spoon, please!", vi: "Bé lấy thêm cái thìa nữa nhé.", easy: false },
  { id: "plant", room: "living-room", word: "plant", en: "The plant is thirsty. Let's water the plant!", vi: "Cây khát nước rồi. Bé tưới cây nào!", easy: true },
  { id: "read", room: "living-room", word: "sofa", en: "Let's sit on the sofa and read a story.", vi: "Mình ngồi lên ghế sofa đọc truyện nhé.", easy: false },
  { id: "sleep", room: "bedroom", word: "bed", en: "It's bedtime. Hop into bed!", vi: "Đến giờ đi ngủ rồi. Bé lên giường nào!", easy: true },
];

/** Little ones get the five easy steps; from four years old, the whole day. */
export function dayFor(age: AgeGroup): DayStep[] {
  return age <= 3 ? DAY.filter((s) => s.easy) : DAY;
}

/** Mum's lines around the day, and what the child can say back. */
export const MUM = {
  morning: "Good morning, sweetie!",
  night: "Good night! Sweet dreams!",
} as const;

export type DayReplyId = "morningMum" | "hello" | "nightMum" | "loveYou";
export const DAY_REPLIES: Record<"morning" | "night", { id: DayReplyId; emoji: string }[]> = {
  morning: [
    { id: "morningMum", emoji: "🌞" },
    { id: "hello", emoji: "👋" },
  ],
  night: [
    { id: "nightMum", emoji: "🌙" },
    { id: "loveYou", emoji: "❤️" },
  ],
};
export const DAY_REPLY_TEXT: Record<DayReplyId, string> = {
  morningMum: "Good morning, Mum!",
  hello: "Hello, Mum!",
  nightMum: "Good night, Mum!",
  loveYou: "I love you, Mum!",
};

const HOME_WORDS = ROOMS.flatMap((r) => r.words);
export const homeWord = (id: string): VocabWord => HOME_WORDS.find((w) => w.id === id)!;

/** Never fewer than one star. */
export function dayStars(mistakes: number): number {
  return mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1;
}
