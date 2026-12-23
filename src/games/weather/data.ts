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
  /** Weather to stay inside for: ask what we need, not what to bring along. */
  inside?: boolean;
  items: WearItem[];
  /** Things of another weather that would be right here too (an umbrella keeps the sun off): never offered as wrong. */
  alsoFits: string[];
}

const w = (id: string, emoji: string, vi: string, en: string, sayVi: string, sayEn: string): WearItem => ({ id, emoji, vi, en, say: { vi: sayVi, en: sayEn } });

/** Good to have in any weather, so never a wrong answer. */
const ANYTIME = ["book", "puzzle", "teddy", "window"];

export const WEATHERS: Weather[] = [
  {
    id: "sunny",
    emoji: "☀️",
    vi: "Trời nắng to!",
    en: "It's hot and sunny!",
    bg: "#FEF3C7",
    alsoFits: ["umbrella", "towel", "kite", "pinwheel", "hair-tie", "peg", ...ANYTIME],
    items: [
      w("cap", "🧢", "mũ", "cap", "Đội mũ để che nắng!", "A cap keeps the sun off!"),
      w("glasses", "🕶️", "kính râm", "sunglasses", "Đeo kính râm để bảo vệ mắt!", "Sunglasses protect your eyes!"),
      w("tshirt", "👕", "áo phông", "T-shirt", "Mặc áo phông cho mát!", "A T-shirt keeps you cool!"),
      w("sunscreen", "🧴", "kem chống nắng", "sunscreen", "Bôi kem chống nắng để da không bị rát!", "Sunscreen keeps your skin safe!"),
      w("water", "🥤", "bình nước", "water bottle", "Mang nước để uống cho mát!", "Water keeps you cool!"),
      w("sun-hat", "👒", "mũ rộng vành", "sun hat", "Đội mũ rộng vành để che cả mặt!", "A sun hat shades your whole face!"),
      w("sandals", "👡", "dép", "sandals", "Đi dép cho mát chân!", "Sandals keep your feet cool!"),
      w("fan", "🪭", "cái quạt", "fan", "Quạt phe phẩy cho bớt nóng!", "A fan blows cool air on you!"),
      w("ice-cream", "🍦", "cây kem", "ice cream", "Ăn kem cho mát lạnh!", "Ice cream cools you down!"),
    ],
  },
  {
    id: "rain",
    emoji: "🌧️",
    vi: "Trời mưa rồi!",
    en: "It's raining!",
    bg: "#DBEAFE",
    alsoFits: ["coat", "cap", "sun-hat", "sandals", "water", "wool-hat", "windbreaker", "blanket", "warm-milk", "soup", "torch", ...ANYTIME],
    items: [
      w("umbrella", "☂️", "ô", "umbrella", "Che ô để không bị ướt!", "An umbrella keeps you dry!"),
      w("boots", "👢", "ủng", "boots", "Đi ủng để lội nước!", "Boots keep your feet dry!"),
      w("raincoat", "🧥‍☔", "áo mưa", "raincoat", "Mặc áo mưa để không bị ướt!", "A raincoat keeps you dry!"),
      w("towel", "🧻‍💧", "khăn khô", "dry towel", "Mang khăn khô để lau người!", "A dry towel wipes off the rain!"),
    ],
  },
  {
    id: "cold",
    emoji: "🌬️",
    vi: "Trời lạnh quá!",
    en: "It's so cold!",
    bg: "#E0F2FE",
    alsoFits: ["boots", "cap", "raincoat", "windbreaker", "towel", "hair-tie", "torch", ...ANYTIME],
    items: [
      w("scarf", "🧣", "khăn quàng", "scarf", "Quàng khăn cho ấm cổ!", "A scarf keeps your neck warm!"),
      w("gloves", "🧤", "găng tay", "gloves", "Đeo găng tay cho ấm tay!", "Gloves keep your hands warm!"),
      w("coat", "🧥", "áo khoác", "coat", "Mặc áo khoác cho ấm!", "A coat keeps you warm!"),
      w("wool-socks", "🧦", "tất len", "warm socks", "Đi tất len cho ấm chân!", "Warm socks keep your feet cozy!"),
      w("warm-milk", "☕", "cốc sữa ấm", "warm milk", "Uống sữa ấm cho ấm bụng!", "Warm milk warms your tummy!"),
      w("wool-hat", "🧢‍❄️", "mũ len", "woolly hat", "Đội mũ len cho ấm đầu!", "A woolly hat keeps your head warm!"),
      w("soup", "🍲", "bát súp nóng", "hot soup", "Ăn súp nóng cho ấm người!", "Hot soup warms you up!"),
      w("blanket", "🛌‍❄️", "chăn bông", "thick blanket", "Đắp chăn bông cho ấm!", "A thick blanket keeps you warm!"),
    ],
  },
  {
    id: "windy",
    emoji: "💨",
    vi: "Trời nhiều gió quá!",
    en: "It's very windy!",
    bg: "#DCFCE7",
    alsoFits: ["coat", "scarf", "wool-hat", "gloves", "wool-socks", "blanket", "warm-milk", "soup", "glasses", "cap", "raincoat", "boots", "towel", "water", "torch", ...ANYTIME],
    items: [
      w("kite", "🪁", "cái diều", "kite", "Gió to thả diều bay thật cao!", "The wind lifts your kite up high!"),
      w("pinwheel", "🌼‍💨", "chong chóng", "pinwheel", "Gió thổi chong chóng quay tít!", "The wind spins your pinwheel!"),
      w("windbreaker", "🧥‍💨", "áo gió", "windbreaker", "Mặc áo gió để gió không lùa vào!", "A windbreaker keeps the wind out!"),
      w("peg", "🧺‍💨", "kẹp quần áo", "clothes peg", "Kẹp quần áo lại để gió không thổi bay!", "A peg stops clothes from blowing away!"),
      w("hair-tie", "🎀", "nơ buộc tóc", "hair bow", "Buộc tóc lại cho khỏi rối!", "Tie your hair so it won't tangle!"),
    ],
  },
  {
    id: "storm",
    emoji: "⛈️",
    vi: "Trời có dông, mình ở trong nhà nhé!",
    en: "There's a storm, so let's stay inside!",
    bg: "#E2E8F0",
    inside: true,
    alsoFits: ["umbrella", "raincoat", "boots", "towel", "water", "fan", "blanket", "warm-milk", "soup", "wool-socks", "coat", "windbreaker", "tshirt"],
    items: [
      w("torch", "🔦", "đèn pin", "torch", "Có đèn pin, mất điện cũng không sợ tối!", "With a torch, the dark isn't scary!"),
      w("window", "🪟", "cửa sổ", "window", "Đóng cửa sổ để mưa không hắt vào!", "Close the window to keep the rain out!"),
      w("book", "📖", "quyển truyện", "story book", "Ở trong nhà đọc truyện thật vui!", "A story is fun when you stay inside!"),
      w("puzzle", "🧩", "bộ xếp hình", "puzzle", "Ở trong nhà mình chơi xếp hình nhé!", "Let's do a puzzle inside!"),
      w("teddy", "🧸", "gấu bông", "teddy bear", "Nghe sấm to thì ôm gấu bông nhé!", "Hug your teddy when the thunder is loud!"),
    ],
  },
];

export const weatherById = (id: string) => WEATHERS.find((x) => x.id === id)!;
export const wearById = (id: string) => WEATHERS.flatMap((x) => x.items).find((i) => i.id === id)!;
