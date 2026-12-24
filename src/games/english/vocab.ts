/**
 * English picture words by topic, for the "Từ vựng" lessons. Emojis are from
 * Unicode 6–9 so they show on older Android tablets; colours are drawn as
 * swatches and numbers as digits.
 */
export interface Word {
  id: string;
  /** English word as spoken and shown, e.g. "dog". */
  en: string;
  /** Vietnamese meaning, spoken in Vietnamese / bilingual mode. */
  vi: string;
  emoji?: string;
  /** Swatch colour for colour words. */
  hex?: string;
  /** Digit for number words. */
  digit?: number;
}

export interface Topic {
  id: string;
  en: string;
  vi: string;
  icon: string;
  minAge: number;
  words: Word[];
}

const w = (en: string, vi: string, emoji: string): Word => ({ id: en, en, vi, emoji });

export const TOPICS: Topic[] = [
  {
    id: "animals",
    en: "Animals",
    vi: "Con vật",
    icon: "🐶",
    minAge: 2,
    words: [
      w("dog", "con chó", "🐶"), w("cat", "con mèo", "🐱"), w("cow", "con bò", "🐮"), w("duck", "con vịt", "🦆"),
      w("pig", "con lợn", "🐷"), w("frog", "con ếch", "🐸"), w("sheep", "con cừu", "🐑"), w("horse", "con ngựa", "🐴"),
      w("bird", "con chim", "🐦"), w("fish", "con cá", "🐟"), w("rabbit", "con thỏ", "🐰"), w("monkey", "con khỉ", "🐵"),
      w("elephant", "con voi", "🐘"), w("lion", "con sư tử", "🦁"), w("bear", "con gấu", "🐻"), w("bee", "con ong", "🐝"),
    ],
  },
  {
    id: "food",
    en: "Food",
    vi: "Đồ ăn",
    icon: "🍎",
    minAge: 2,
    words: [
      w("apple", "quả táo", "🍎"), w("banana", "quả chuối", "🍌"), w("orange", "quả cam", "🍊"), w("grapes", "chùm nho", "🍇"),
      w("strawberry", "quả dâu tây", "🍓"), w("watermelon", "quả dưa hấu", "🍉"), w("carrot", "củ cà rốt", "🥕"),
      w("corn", "bắp ngô", "🌽"), w("bread", "bánh mì", "🍞"), w("egg", "quả trứng", "🥚"), w("milk", "sữa", "🥛"),
      w("cake", "bánh ngọt", "🍰"),
    ],
  },
  {
    id: "colors",
    en: "Colors",
    vi: "Màu sắc",
    icon: "🎨",
    minAge: 3,
    words: [
      { id: "red", en: "red", vi: "màu đỏ", hex: "#EF4444" },
      { id: "yellow", en: "yellow", vi: "màu vàng", hex: "#FACC15" },
      { id: "blue", en: "blue", vi: "màu xanh dương", hex: "#3B82F6" },
      { id: "green", en: "green", vi: "màu xanh lá", hex: "#22C55E" },
      { id: "orange-color", en: "orange", vi: "màu cam", hex: "#FB923C" },
      { id: "purple", en: "purple", vi: "màu tím", hex: "#A855F7" },
      { id: "pink", en: "pink", vi: "màu hồng", hex: "#F472B6" },
      { id: "brown", en: "brown", vi: "màu nâu", hex: "#92400E" },
      { id: "black", en: "black", vi: "màu đen", hex: "#1F2937" },
      { id: "white", en: "white", vi: "màu trắng", hex: "#FFFFFF" },
    ],
  },
  {
    id: "numbers",
    en: "Numbers",
    vi: "Số đếm",
    icon: "🔢",
    minAge: 3,
    words: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"].map((en, i) => ({
      id: en,
      en,
      vi: ["một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"][i],
      digit: i + 1,
    })),
  },
  {
    id: "body",
    en: "My body",
    vi: "Cơ thể",
    icon: "👋",
    minAge: 3,
    words: [
      w("eyes", "đôi mắt", "👀"), w("ear", "cái tai", "👂"), w("nose", "cái mũi", "👃"), w("mouth", "cái miệng", "👄"),
      w("hand", "bàn tay", "✋"), w("feet", "bàn chân", "👣"),
    ],
  },
  {
    id: "things",
    en: "Things",
    vi: "Đồ vật",
    icon: "⚽",
    minAge: 3,
    words: [
      w("ball", "quả bóng", "⚽"), w("car", "ô tô", "🚗"), w("bus", "xe buýt", "🚌"), w("book", "quyển sách", "📖"),
      w("bed", "cái giường", "🛏️"), w("cup", "cái cốc", "☕"), w("hat", "cái mũ", "🎩"), w("shoe", "chiếc giày", "👟"),
      w("house", "ngôi nhà", "🏠"), w("tree", "cái cây", "🌳"), w("flower", "bông hoa", "🌸"), w("umbrella", "cái ô", "☂️"),
      w("sun", "mặt trời", "☀️"), w("moon", "mặt trăng", "🌙"), w("star", "ngôi sao", "⭐"), w("key", "chìa khóa", "🔑"),
    ],
  },
  {
    id: "vehicles",
    en: "Things that go",
    vi: "Xe cộ",
    icon: "🚂",
    minAge: 2,
    words: [
      w("train", "tàu hỏa", "🚂"), w("plane", "máy bay", "✈️"), w("bicycle", "xe đạp", "🚲"), w("motorbike", "xe máy", "🛵"),
      w("boat", "thuyền", "⛵"), w("truck", "xe tải", "🚚"), w("fire engine", "xe cứu hỏa", "🚒"), w("ambulance", "xe cứu thương", "🚑"),
      w("police car", "xe cảnh sát", "🚓"), w("tractor", "máy cày", "🚜"), w("helicopter", "máy bay trực thăng", "🚁"), w("rocket", "tên lửa", "🚀"),
    ],
  },
  {
    id: "family",
    en: "My family",
    vi: "Gia đình",
    icon: "👨‍👩‍👧",
    minAge: 2,
    words: [
      w("mother", "mẹ", "👩"), w("father", "bố", "👨"), w("grandmother", "bà", "👵"), w("grandfather", "ông", "👴"),
      w("baby", "em bé", "👶"), w("boy", "bé trai", "👦"), w("girl", "bé gái", "👧"), w("family", "gia đình", "👨‍👩‍👧"),
    ],
  },
  {
    id: "clothes",
    en: "Clothes",
    vi: "Quần áo",
    icon: "👕",
    minAge: 3,
    words: [
      w("shirt", "cái áo", "👕"), w("trousers", "cái quần", "👖"), w("dress", "cái váy", "👗"), w("coat", "áo khoác", "🧥"),
      w("socks", "đôi tất", "🧦"), w("sandals", "đôi dép", "👡"), w("cap", "mũ lưỡi trai", "🧢"), w("scarf", "khăn quàng cổ", "🧣"),
      w("gloves", "găng tay", "🧤"), w("glasses", "kính mắt", "👓"), w("backpack", "ba lô", "🎒"),
    ],
  },
  {
    id: "weather",
    en: "Weather",
    vi: "Thời tiết",
    icon: "🌈",
    minAge: 3,
    words: [
      w("rain", "mưa", "🌧️"), w("cloud", "đám mây", "☁️"), w("wind", "gió", "🌬️"), w("snow", "tuyết", "❄️"),
      w("storm", "cơn bão", "⛈️"), w("rainbow", "cầu vồng", "🌈"), w("sunshine", "nắng", "☀️"),
    ],
  },
];

export const topicById = (id: string) => TOPICS.find((t) => t.id === id) ?? TOPICS[0];

export function wordById(topicId: string, id: string): Word {
  const t = topicById(topicId);
  return t.words.find((x) => x.id === id) ?? t.words[0];
}

/** Every word, once per spoken form (e.g. "orange" the fruit and the colour share one clip). */
export function allWords(): Word[] {
  return TOPICS.flatMap((t) => t.words);
}
