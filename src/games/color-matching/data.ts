export interface KidColor {
  id: string;
  name: string; // "đỏ"
  hex: string;
}

export const COLORS: KidColor[] = [
  { id: "red", name: "đỏ", hex: "#EF4444" },
  { id: "yellow", name: "vàng", hex: "#FACC15" },
  { id: "blue", name: "xanh dương", hex: "#3B82F6" },
  { id: "green", name: "xanh lá", hex: "#22C55E" },
  { id: "orange", name: "cam", hex: "#FB923C" },
  { id: "purple", name: "tím", hex: "#A855F7" },
  { id: "pink", name: "hồng", hex: "#F472B6" },
];

/** Real-world objects with a clear colour (for older kids). Emoji placeholders. */
export const OBJECTS: { emoji: string; name: string; color: string }[] = [
  { emoji: "🍎", name: "quả táo", color: "red" },
  { emoji: "🍓", name: "quả dâu", color: "red" },
  { emoji: "🍌", name: "quả chuối", color: "yellow" },
  { emoji: "🌻", name: "bông hoa hướng dương", color: "yellow" },
  { emoji: "🐳", name: "chú cá voi", color: "blue" },
  { emoji: "🫐", name: "quả việt quất", color: "blue" },
  { emoji: "🐸", name: "chú ếch", color: "green" },
  { emoji: "🥦", name: "cây súp lơ xanh", color: "green" },
  { emoji: "🍊", name: "quả cam", color: "orange" },
  { emoji: "🥕", name: "củ cà rốt", color: "orange" },
  { emoji: "🍇", name: "chùm nho", color: "purple" },
  { emoji: "🍆", name: "quả cà tím", color: "purple" },
  { emoji: "🌸", name: "bông hoa anh đào", color: "pink" },
  { emoji: "🐷", name: "chú lợn", color: "pink" },
];
