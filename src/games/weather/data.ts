export interface WearItem {
  id: string;
  emoji: string;
  vi: string;
  en: string;
  /** Why we wear it, said after a right pick. */
  say: { vi: string; en: string };
}

export interface Weather {
  id: string;
  emoji: string;
  /** Short scene line, e.g. "Trời mưa rồi!". */
  vi: string;
  en: string;
  bg: string;
  items: WearItem[];
  /** Things of another weather that would be right here too (an umbrella keeps the sun off): never offered as wrong. */
  alsoFits: string[];
}

const w = (id: string, emoji: string, vi: string, en: string, sayVi: string, sayEn: string): WearItem => ({ id, emoji, vi, en, say: { vi: sayVi, en: sayEn } });

export const WEATHERS: Weather[] = [
  {
    id: "sunny",
    emoji: "☀️",
    vi: "Trời nắng to!",
    en: "It's hot and sunny!",
    bg: "#FEF3C7",
    alsoFits: ["umbrella"],
    items: [
      w("cap", "🧢", "mũ", "cap", "Đội mũ để che nắng!", "A cap keeps the sun off!"),
      w("glasses", "🕶️", "kính râm", "sunglasses", "Đeo kính râm để bảo vệ mắt!", "Sunglasses protect your eyes!"),
      w("tshirt", "👕", "áo phông", "T-shirt", "Mặc áo phông cho mát!", "A T-shirt keeps you cool!"),
      w("sunscreen", "🧴", "kem chống nắng", "sunscreen", "Bôi kem chống nắng để da không bị rát!", "Sunscreen keeps your skin safe!"),
      w("water", "🥤", "bình nước", "water bottle", "Mang nước để uống cho mát!", "Water keeps you cool!"),
    ],
  },
  {
    id: "rain",
    emoji: "🌧️",
    vi: "Trời mưa rồi!",
    en: "It's raining!",
    bg: "#DBEAFE",
    alsoFits: ["coat", "cap"],
    items: [
      w("umbrella", "☂️", "ô", "umbrella", "Che ô để không bị ướt!", "An umbrella keeps you dry!"),
      w("boots", "👢", "ủng", "boots", "Đi ủng để lội nước!", "Boots keep your feet dry!"),
    ],
  },
  {
    id: "cold",
    emoji: "🌬️",
    vi: "Trời lạnh quá!",
    en: "It's so cold!",
    bg: "#E0F2FE",
    alsoFits: ["boots"],
    items: [
      w("scarf", "🧣", "khăn quàng", "scarf", "Quàng khăn cho ấm cổ!", "A scarf keeps your neck warm!"),
      w("gloves", "🧤", "găng tay", "gloves", "Đeo găng tay cho ấm tay!", "Gloves keep your hands warm!"),
      w("coat", "🧥", "áo khoác", "coat", "Mặc áo khoác cho ấm!", "A coat keeps you warm!"),
      w("wool-socks", "🧦", "tất len", "warm socks", "Đi tất len cho ấm chân!", "Warm socks keep your feet cozy!"),
      w("warm-milk", "☕", "cốc sữa ấm", "warm milk", "Uống sữa ấm cho ấm bụng!", "Warm milk warms your tummy!"),
    ],
  },
];

export const weatherById = (id: string) => WEATHERS.find((x) => x.id === id)!;
export const wearById = (id: string) => WEATHERS.flatMap((x) => x.items).find((i) => i.id === id)!;
