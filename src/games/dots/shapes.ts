export type Pt = readonly [number, number];

export interface DotShape {
  id: string;
  emoji: string;
  vi: string;
  en: string;
  /** Fill colour shown when the picture is finished. */
  color: string;
  /** Dots in drawing order, in a 100 × 100 box; the last joins back to the first. */
  dots: Pt[];
}

/** A five-pointed star: outer and inner points in turn, starting at the top. */
const star: Pt[] = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 19 : 44;
  const a = (-90 + i * 36) * (Math.PI / 180);
  return [+(50 + r * Math.cos(a)).toFixed(1), +(54 + r * Math.sin(a)).toFixed(1)] as const;
});

export const DOT_SHAPES: DotShape[] = [
  { id: "tent", emoji: "⛺", vi: "cái lều", en: "tent", color: "#FDE68A", dots: [[50, 15], [85, 85], [15, 85]] },
  { id: "kite", emoji: "🪁", vi: "con diều", en: "kite", color: "#FBCFE8", dots: [[50, 10], [80, 40], [50, 90], [20, 40]] },
  { id: "house", emoji: "🏠", vi: "ngôi nhà", en: "house", color: "#FED7AA", dots: [[20, 88], [20, 45], [50, 15], [80, 45], [80, 88]] },
  { id: "diamond", emoji: "💎", vi: "viên kim cương", en: "diamond", color: "#BAE6FD", dots: [[30, 20], [70, 20], [88, 40], [50, 88], [12, 40]] },
  { id: "fish", emoji: "🐟", vi: "con cá", en: "fish", color: "#A5F3FC", dots: [[8, 50], [30, 32], [58, 28], [78, 44], [94, 28], [94, 72], [78, 56], [58, 72], [30, 68]] },
  { id: "boat", emoji: "⛵", vi: "con thuyền", en: "boat", color: "#C7D2FE", dots: [[48, 8], [80, 62], [52, 62], [52, 70], [88, 70], [72, 90], [28, 90], [12, 70], [48, 70]] },
  { id: "heart", emoji: "❤️", vi: "trái tim", en: "heart", color: "#FECACA", dots: [[50, 88], [20, 58], [12, 36], [22, 18], [40, 16], [50, 30], [60, 16], [78, 18], [88, 36], [80, 58]] },
  { id: "star", emoji: "⭐", vi: "ngôi sao", en: "star", color: "#FEF08A", dots: star },
  { id: "tree", emoji: "🌲", vi: "cây thông", en: "tree", color: "#BBF7D0", dots: [[50, 6], [76, 40], [62, 40], [84, 68], [56, 68], [56, 92], [44, 92], [44, 68], [16, 68], [38, 40]] },
  { id: "gift", emoji: "🎁", vi: "hộp quà", en: "present", color: "#FBCFE8", dots: [[18, 30], [82, 30], [82, 88], [18, 88]] },
  { id: "flag", emoji: "🚩", vi: "lá cờ", en: "flag", color: "#FECACA", dots: [[25, 92], [25, 10], [80, 28], [25, 46]] },
  { id: "envelope", emoji: "✉️", vi: "phong thư", en: "envelope", color: "#E0E7FF", dots: [[12, 28], [50, 56], [88, 28], [88, 82], [12, 82]] },
  { id: "bell", emoji: "🔔", vi: "cái chuông", en: "bell", color: "#FDE68A", dots: [[50, 10], [66, 22], [70, 58], [86, 80], [14, 80], [30, 58], [34, 22]] },
  { id: "rocket", emoji: "🚀", vi: "tên lửa", en: "rocket", color: "#DDD6FE", dots: [[50, 6], [66, 30], [66, 70], [82, 90], [50, 80], [18, 90], [34, 70], [34, 30]] },
  { id: "mushroom", emoji: "🍄", vi: "cây nấm", en: "mushroom", color: "#FCA5A5", dots: [[10, 52], [24, 26], [50, 12], [76, 26], [90, 52], [62, 52], [64, 90], [36, 90], [38, 52]] },
  { id: "trophy", emoji: "🏆", vi: "chiếc cúp", en: "trophy", color: "#FEF08A", dots: [[22, 12], [78, 12], [70, 48], [56, 58], [60, 80], [72, 92], [28, 92], [40, 80], [44, 58], [30, 48]] },
  { id: "pizza", emoji: "🍕", vi: "miếng pizza", en: "pizza", color: "#FDE68A", dots: [[12, 18], [88, 18], [50, 90]] },
  { id: "cup", emoji: "🥤", vi: "cốc nước", en: "cup", color: "#BAE6FD", dots: [[18, 12], [82, 12], [70, 90], [30, 90]] },
  { id: "watermelon", emoji: "🍉", vi: "miếng dưa hấu", en: "watermelon", color: "#FCA5A5", dots: [[8, 28], [92, 28], [78, 64], [50, 80], [22, 64]] },
  { id: "carrot", emoji: "🥕", vi: "củ cà rốt", en: "carrot", color: "#FED7AA", dots: [[32, 14], [68, 14], [76, 34], [50, 92], [24, 34]] },
  { id: "crown", emoji: "👑", vi: "cái vương miện", en: "crown", color: "#FEF08A", dots: [[16, 84], [8, 28], [32, 52], [50, 14], [68, 52], [92, 28], [84, 84]] },
  { id: "moon", emoji: "🌙", vi: "mặt trăng", en: "moon", color: "#FEF9C3", dots: [[64, 8], [34, 18], [16, 50], [34, 82], [64, 92], [46, 72], [40, 50], [46, 28]] },
  { id: "cat", emoji: "🐱", vi: "con mèo", en: "cat", color: "#FED7AA", dots: [[14, 10], [36, 26], [64, 26], [86, 10], [90, 56], [70, 86], [30, 86], [10, 56]] },
  { id: "shirt", emoji: "👕", vi: "cái áo", en: "shirt", color: "#BAE6FD", dots: [[34, 14], [66, 14], [92, 36], [78, 52], [70, 42], [70, 88], [30, 88], [30, 42], [22, 52], [8, 36]] },
  { id: "car", emoji: "🚗", vi: "chiếc ô tô", en: "car", color: "#FECACA", dots: [[6, 72], [8, 50], [26, 46], [38, 24], [66, 24], [78, 46], [94, 52], [94, 72], [74, 80], [26, 80]] },
];

export const shapeById = (id: string) => DOT_SHAPES.find((s) => s.id === id)!;
