export interface Thing {
  emoji: string;
  vi: string;
  en: string;
}

export interface Pair {
  id: string;
  a: Thing;
  b: Thing;
}

const th = (emoji: string, vi: string, en: string): Thing => ({ emoji, vi, en });

/** Things that go together in a child's day. Emojis from Unicode 6–11 so older tablets show them. */
export const PAIRS: Pair[] = [
  { id: "lock", a: th("🔒", "ổ khoá", "lock"), b: th("🔑", "chìa khoá", "key") },
  { id: "sock", a: th("🧦", "đôi tất", "socks"), b: th("👟", "đôi giày", "shoes") },
  { id: "spoon", a: th("🥄", "cái thìa", "spoon"), b: th("🥣", "cái bát", "bowl") },
  { id: "pencil", a: th("✏️", "bút chì", "pencil"), b: th("📒", "quyển vở", "notebook") },
  { id: "bee", a: th("🐝", "con ong", "bee"), b: th("🌻", "bông hoa", "flower") },
  { id: "dog", a: th("🐶", "con chó", "dog"), b: th("🦴", "khúc xương", "bone") },
  { id: "rabbit", a: th("🐰", "con thỏ", "rabbit"), b: th("🥕", "củ cà rốt", "carrot") },
  { id: "monkey", a: th("🐒", "con khỉ", "monkey"), b: th("🍌", "quả chuối", "banana") },
  { id: "ball", a: th("⚽", "quả bóng", "ball"), b: th("🥅", "khung thành", "goal") },
  { id: "umbrella", a: th("☂️", "cái ô", "umbrella"), b: th("🌧️", "trời mưa", "rain") },
  { id: "pan", a: th("🍳", "cái chảo", "pan"), b: th("🥚", "quả trứng", "egg") },
  { id: "paint", a: th("🎨", "bảng màu", "paints"), b: th("🖌️", "cây cọ", "brush") },
  { id: "car", a: th("🚗", "ô tô", "car"), b: th("⛽", "cây xăng", "gas pump") },
  { id: "cow", a: th("🐄", "con bò", "cow"), b: th("🥛", "cốc sữa", "milk") },
  { id: "mouse", a: th("🐭", "con chuột", "mouse"), b: th("🧀", "miếng phô mai", "cheese") },
  { id: "panda", a: th("🐼", "gấu trúc", "panda"), b: th("🎋", "cây tre", "bamboo") },
  { id: "honey", a: th("🍯", "hũ mật ong", "honey"), b: th("🐻", "chú gấu", "bear") },
  { id: "letter", a: th("✉️", "lá thư", "letter"), b: th("📮", "hòm thư", "mailbox") },
  { id: "train", a: th("🚂", "tàu hoả", "train"), b: th("🛤️", "đường ray", "tracks") },
  { id: "cake", a: th("🎂", "bánh sinh nhật", "birthday cake"), b: th("🕯️", "cây nến", "candle") },
  { id: "gift", a: th("🎁", "hộp quà", "present"), b: th("🎀", "chiếc nơ", "bow") },
  { id: "squirrel", a: th("🐿️", "con sóc", "squirrel"), b: th("🌰", "hạt dẻ", "chestnut") },
  { id: "moon", a: th("🌙", "mặt trăng", "moon"), b: th("⭐", "ngôi sao", "star") },
  { id: "glove", a: th("🧤", "găng tay", "glove"), b: th("✋", "bàn tay", "hand") },
  { id: "goldfish", a: th("🐠", "cá vàng", "goldfish"), b: th("🌊", "nước", "water") },
  { id: "rod", a: th("🎣", "cần câu", "fishing rod"), b: th("🐟", "con cá", "fish") },
];

/** Pairs whose second things could be swapped (a fishing rod goes with fish, and with water): never offered together. */
const MIXED_UP: [string, string][] = [
  ["goldfish", "rod"],
  ["goldfish", "umbrella"],
  ["paint", "pencil"],
  ["letter", "pencil"],
  ["car", "train"],
  ["panda", "honey"],
  ["cake", "gift"],
  ["glove", "sock"],
  ["mouse", "squirrel"],
  ["pan", "spoon"],
];
export const mixedUp = (a: string, b: string) => MIXED_UP.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export const pairById = (id: string) => PAIRS.find((p) => p.id === id)!;
