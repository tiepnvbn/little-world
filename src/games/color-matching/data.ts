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

/**
 * Real-world objects with one clear colour (for older kids). Each is drawn by
 * ObjectArt in the exact palette colour, so the picture always matches the
 * colour the voice reads. Avoid objects whose colour is debatable (a
 * blueberry is blue to some, purple to others).
 */
export const OBJECTS: { id: string; name: string; color: string }[] = [
  { id: "apple", name: "quả táo", color: "red" },
  { id: "strawberry", name: "quả dâu", color: "red" },
  { id: "banana", name: "quả chuối", color: "yellow" },
  { id: "sunflower", name: "bông hoa hướng dương", color: "yellow" },
  { id: "whale", name: "chú cá voi", color: "blue" },
  { id: "frog", name: "chú ếch", color: "green" },
  { id: "broccoli", name: "cây súp lơ xanh", color: "green" },
  { id: "orange", name: "quả cam", color: "orange" },
  { id: "carrot", name: "củ cà rốt", color: "orange" },
  { id: "grapes", name: "chùm nho", color: "purple" },
  { id: "eggplant", name: "quả cà tím", color: "purple" },
  { id: "blossom", name: "bông hoa anh đào", color: "pink" },
  { id: "pig", name: "chú lợn", color: "pink" },
];
