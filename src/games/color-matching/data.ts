export interface KidColor {
  id: string;
  name: string; // "đỏ"
  en: string; // "red"
  hex: string;
}

export const COLORS: KidColor[] = [
  { id: "red", en: "red", name: "đỏ", hex: "#EF4444" },
  { id: "yellow", en: "yellow", name: "vàng", hex: "#FACC15" },
  { id: "blue", en: "blue", name: "xanh dương", hex: "#3B82F6" },
  { id: "green", en: "green", name: "xanh lá", hex: "#22C55E" },
  { id: "orange", en: "orange", name: "cam", hex: "#FB923C" },
  { id: "purple", en: "purple", name: "tím", hex: "#A855F7" },
  { id: "pink", en: "pink", name: "hồng", hex: "#F472B6" },
];

/**
 * Real-world objects with one clear colour (for older kids). Each is drawn by
 * ObjectArt in the exact palette colour, so the picture always matches the
 * colour the voice reads. Avoid objects whose colour is debatable (a
 * blueberry is blue to some, purple to others).
 */
export const OBJECTS: { id: string; name: string; en: string; color: string }[] = [
  { id: "apple", en: "apple", name: "quả táo", color: "red" },
  { id: "strawberry", en: "strawberry", name: "quả dâu", color: "red" },
  { id: "tomato", en: "tomato", name: "quả cà chua", color: "red" },
  { id: "banana", en: "banana", name: "quả chuối", color: "yellow" },
  { id: "sunflower", en: "sunflower", name: "bông hoa hướng dương", color: "yellow" },
  { id: "chick", en: "chick", name: "chú gà con", color: "yellow" },
  { id: "whale", en: "whale", name: "chú cá voi", color: "blue" },
  { id: "drop", en: "water drop", name: "giọt nước", color: "blue" },
  { id: "jeans", en: "pair of jeans", name: "cái quần bò", color: "blue" },
  { id: "frog", en: "frog", name: "chú ếch", color: "green" },
  { id: "broccoli", en: "broccoli", name: "cây súp lơ xanh", color: "green" },
  { id: "leaf", en: "leaf", name: "chiếc lá", color: "green" },
  { id: "orange", en: "orange", name: "quả cam", color: "orange" },
  { id: "carrot", en: "carrot", name: "củ cà rốt", color: "orange" },
  { id: "pumpkin", en: "pumpkin", name: "quả bí ngô", color: "orange" },
  { id: "fox", en: "fox", name: "chú cáo", color: "orange" },
  { id: "grapes", en: "grapes", name: "chùm nho", color: "purple" },
  { id: "eggplant", en: "eggplant", name: "quả cà tím", color: "purple" },
  { id: "lavender", en: "lavender flower", name: "bông hoa oải hương", color: "purple" },
  { id: "blossom", en: "cherry blossom", name: "bông hoa anh đào", color: "pink" },
  { id: "pig", en: "pig", name: "chú lợn", color: "pink" },
  { id: "flamingo", en: "flamingo", name: "chú hồng hạc", color: "pink" },
];
