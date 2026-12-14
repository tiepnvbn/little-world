import type { Lang } from "./lang";

/** On-screen text the child sees (parent settings stay in Vietnamese). */
const STRINGS = {
  vi: {
    hello: (name: string) => `Chào ${name}! Hôm nay mình chơi gì nào?`,
    games: "Trò chơi",
    english: "Học tiếng Anh",
    recommended: "Hợp với bé",
    continue: "Chơi tiếp",
    home: "Về nhà",
    pause: "Tạm dừng",
    paused: "Tạm dừng",
    replay: "Chơi lại",
    great: "Giỏi quá!",
    stars: (n: number) => `${n} ngôi sao`,
    listen: "Nghe lại",
    colorHint: "Kéo vào giỏ hoặc chạm vào giỏ cùng màu",
    basket: (c: string) => `Giỏ màu ${c}`,
    balloon: (c: string) => `Quả bóng màu ${c}`,
    slotOf: (s: string) => `Chỗ của ${s}`,
    number: (n: string) => `Số ${n}`,
    abcHint: "Chạm vào chữ cái để nghe",
    findHint: "Nghe và chạm vào chữ cái đúng",
    sliceOf: (n: number) => (n === 2 ? "Một nửa" : `Một phần ${n}`),
    halfOf: (o: string) => `Nửa ${o}`,
    piece: (n: number) => `Mảnh ghép số ${n}`,
    gap: "Chỗ còn thiếu",
    bodyHint: "Chạm vào bạn nhỏ để nghe. Vuốt để xoay.",
    homeHint: "Chạm vào đồ vật để nghe. Vuốt để xoay phòng.",
    turnLeft: "Xoay sang trái",
    turnRight: "Xoay sang phải",
  },
  en: {
    hello: (name: string) => `Hi ${name}! What shall we play today?`,
    games: "Games",
    english: "Learn English",
    recommended: "For you",
    continue: "Continue",
    home: "Home",
    pause: "Pause",
    paused: "Paused",
    replay: "Play again",
    great: "Great job!",
    stars: (n: number) => `${n} stars`,
    listen: "Listen again",
    colorHint: "Drag or tap the basket with the same color",
    basket: (c: string) => `${c} basket`,
    balloon: (c: string) => `${c} balloon`,
    slotOf: (s: string) => `Place for the ${s}`,
    number: (n: string) => `Number ${n}`,
    abcHint: "Tap a letter to hear it",
    findHint: "Listen and tap the right letter",
    sliceOf: (n: number) => (n === 2 ? "One half" : n === 4 ? "One quarter" : `One ${["", "", "", "third", "", "", "sixth", "", "eighth"][n]}`),
    halfOf: (o: string) => `Half of the ${o}`,
    piece: (n: number) => `Piece number ${n}`,
    gap: "Missing part",
    bodyHint: "Tap the body to hear it. Swipe to turn.",
    homeHint: "Tap a thing to hear it. Swipe to turn the room.",
    turnLeft: "Turn left",
    turnRight: "Turn right",
  },
} as const;

export type UiStrings = (typeof STRINGS)["vi"];

export function ui(lang: Lang): UiStrings {
  return STRINGS[lang] as UiStrings;
}
