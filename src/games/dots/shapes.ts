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
];

export const shapeById = (id: string) => DOT_SHAPES.find((s) => s.id === id)!;
