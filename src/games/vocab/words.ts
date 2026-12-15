/**
 * Picture-word vocabulary for the "tap a thing, hear its English name" lessons.
 * Each topic (my body, at home, at the supermarket, at the playground...) is a
 * list of words; a lesson renders the topic's scene and speaks the word that
 * was tapped. Voice lines are listed from `VOCAB_TOPICS` in phrases.ts /
 * phrases-en.ts, so adding a topic here and recording it is all it takes.
 */
import { CLOTHES, FRIEND_NAMES } from "@/games/dressup/wardrobe";

export interface VocabWord {
  /** Stable id, also used in saved progress. */
  id: string;
  /** English word, said and shown to the child ("nose"). */
  en: string;
  /** Vietnamese meaning, shown and spoken outside English-only mode. */
  vi: string;
}

export interface VocabTopic {
  id: string;
  words: VocabWord[];
}

/** Parts of the body the 3D figure can show. Paired parts use the singular ("eye"). */
export const BODY_PARTS: VocabTopic = {
  id: "body",
  words: [
    { id: "hair", en: "hair", vi: "tóc" },
    { id: "head", en: "head", vi: "cái đầu" },
    { id: "face", en: "face", vi: "khuôn mặt" },
    { id: "eye", en: "eye", vi: "con mắt" },
    { id: "eyebrow", en: "eyebrow", vi: "lông mày" },
    { id: "ear", en: "ear", vi: "cái tai" },
    { id: "nose", en: "nose", vi: "cái mũi" },
    { id: "mouth", en: "mouth", vi: "cái miệng" },
    { id: "cheek", en: "cheek", vi: "má" },
    { id: "neck", en: "neck", vi: "cái cổ" },
    { id: "shoulder", en: "shoulder", vi: "bờ vai" },
    { id: "arm", en: "arm", vi: "cánh tay" },
    { id: "elbow", en: "elbow", vi: "khuỷu tay" },
    { id: "hand", en: "hand", vi: "bàn tay" },
    { id: "finger", en: "finger", vi: "ngón tay" },
    { id: "chest", en: "chest", vi: "ngực" },
    { id: "tummy", en: "tummy", vi: "cái bụng" },
    { id: "back", en: "back", vi: "cái lưng" },
    { id: "bottom", en: "bottom", vi: "cái mông" },
    { id: "leg", en: "leg", vi: "cái chân" },
    { id: "knee", en: "knee", vi: "đầu gối" },
    { id: "foot", en: "foot", vi: "bàn chân" },
    { id: "toe", en: "toe", vi: "ngón chân" },
  ],
};

/**
 * One place of a multi-scene lesson (a room of the house, a corner of the
 * supermarket): its name is a word too ("Kitchen!"), then the things in it.
 */
export interface SceneTopic extends VocabTopic {
  name: VocabWord;
  emoji: string;
}

export const ROOMS: SceneTopic[] = [
  {
    id: "living-room",
    name: { id: "living-room", en: "living room", vi: "phòng khách" },
    emoji: "🛋️",
    words: [
      { id: "sofa", en: "sofa", vi: "ghế sofa" },
      { id: "table", en: "table", vi: "cái bàn" },
      { id: "tv", en: "TV", vi: "cái ti vi" },
      { id: "lamp", en: "lamp", vi: "cái đèn" },
      { id: "clock", en: "clock", vi: "đồng hồ" },
      { id: "window", en: "window", vi: "cửa sổ" },
      { id: "door", en: "door", vi: "cửa ra vào" },
      { id: "rug", en: "rug", vi: "tấm thảm" },
      { id: "plant", en: "plant", vi: "chậu cây" },
    ],
  },
  {
    id: "bedroom",
    name: { id: "bedroom", en: "bedroom", vi: "phòng ngủ" },
    emoji: "🛏️",
    words: [
      { id: "bed", en: "bed", vi: "cái giường" },
      { id: "pillow", en: "pillow", vi: "cái gối" },
      { id: "blanket", en: "blanket", vi: "cái chăn" },
      { id: "wardrobe", en: "wardrobe", vi: "tủ quần áo" },
      { id: "teddy-bear", en: "teddy bear", vi: "gấu bông" },
      { id: "bookshelf", en: "bookshelf", vi: "giá sách" },
      { id: "book", en: "book", vi: "quyển sách" },
      { id: "toy-box", en: "toy box", vi: "hộp đồ chơi" },
    ],
  },
  {
    id: "kitchen",
    name: { id: "kitchen", en: "kitchen", vi: "nhà bếp" },
    emoji: "🍳",
    words: [
      { id: "fridge", en: "fridge", vi: "tủ lạnh" },
      { id: "stove", en: "stove", vi: "cái bếp" },
      { id: "pot", en: "pot", vi: "cái nồi" },
      { id: "sink", en: "sink", vi: "bồn rửa" },
      { id: "chair", en: "chair", vi: "cái ghế" },
      { id: "plate", en: "plate", vi: "cái đĩa" },
      { id: "cup", en: "cup", vi: "cái cốc" },
      { id: "spoon", en: "spoon", vi: "cái thìa" },
    ],
  },
  {
    id: "bathroom",
    name: { id: "bathroom", en: "bathroom", vi: "phòng tắm" },
    emoji: "🛁",
    words: [
      { id: "bathtub", en: "bathtub", vi: "bồn tắm" },
      { id: "toilet", en: "toilet", vi: "bồn cầu" },
      { id: "mirror", en: "mirror", vi: "cái gương" },
      { id: "towel", en: "towel", vi: "khăn tắm" },
      { id: "toothbrush", en: "toothbrush", vi: "bàn chải đánh răng" },
      { id: "soap", en: "soap", vi: "xà phòng" },
      { id: "rubber-duck", en: "rubber duck", vi: "vịt cao su" },
    ],
  },
];

/** Going to the supermarket with mum and dad. */
export const MARKET: SceneTopic[] = [
  {
    id: "produce",
    name: { id: "fruits-and-vegetables", en: "fruits and vegetables", vi: "rau củ quả" },
    emoji: "🍎",
    words: [
      { id: "apple", en: "apple", vi: "quả táo" },
      { id: "banana", en: "banana", vi: "quả chuối" },
      { id: "orange", en: "orange", vi: "quả cam" },
      { id: "grapes", en: "grapes", vi: "chùm nho" },
      { id: "watermelon", en: "watermelon", vi: "quả dưa hấu" },
      { id: "carrot", en: "carrot", vi: "củ cà rốt" },
      { id: "tomato", en: "tomato", vi: "quả cà chua" },
      { id: "cabbage", en: "cabbage", vi: "bắp cải" },
    ],
  },
  {
    id: "food",
    name: { id: "food", en: "food", vi: "đồ ăn" },
    emoji: "🥛",
    words: [
      { id: "bread", en: "bread", vi: "bánh mì" },
      { id: "milk", en: "milk", vi: "sữa" },
      { id: "eggs", en: "eggs", vi: "trứng" },
      { id: "cheese", en: "cheese", vi: "phô mai" },
      { id: "juice", en: "juice", vi: "nước ép" },
      { id: "fish", en: "fish", vi: "con cá" },
      { id: "ice-cream", en: "ice cream", vi: "kem" },
      { id: "cookies", en: "cookies", vi: "bánh quy" },
    ],
  },
  {
    id: "toys",
    name: { id: "toys", en: "toys", vi: "đồ chơi" },
    emoji: "🧸",
    words: [
      { id: "doll", en: "doll", vi: "búp bê" },
      { id: "toy-car", en: "toy car", vi: "ô tô đồ chơi" },
      { id: "robot", en: "robot", vi: "rô bốt" },
      { id: "kite", en: "kite", vi: "cái diều" },
      { id: "blocks", en: "blocks", vi: "đồ xếp hình" },
      { id: "balloon", en: "balloon", vi: "bóng bay" },
      { id: "ball", en: "ball", vi: "quả bóng" },
    ],
  },
  {
    id: "checkout",
    name: { id: "checkout", en: "checkout", vi: "quầy thanh toán" },
    emoji: "🛒",
    words: [
      { id: "shopping-cart", en: "shopping cart", vi: "xe đẩy hàng" },
      { id: "basket", en: "basket", vi: "giỏ hàng" },
      { id: "cashier", en: "cashier", vi: "người thu ngân" },
      { id: "cash-register", en: "cash register", vi: "máy tính tiền" },
      { id: "money", en: "money", vi: "tiền" },
      { id: "shopping-bag", en: "shopping bag", vi: "túi đựng đồ" },
      { id: "escalator", en: "escalator", vi: "thang cuốn" },
    ],
  },
];

/** A day at kindergarten: the classroom, art and music, the playground. */
export const SCHOOL: SceneTopic[] = [
  {
    id: "classroom",
    name: { id: "classroom", en: "classroom", vi: "lớp học" },
    emoji: "🏫",
    words: [
      { id: "teacher", en: "teacher", vi: "cô giáo" },
      { id: "board", en: "board", vi: "cái bảng" },
      { id: "desk", en: "desk", vi: "bàn học" },
      { id: "pencil", en: "pencil", vi: "bút chì" },
      { id: "crayons", en: "crayons", vi: "bút sáp màu" },
      { id: "scissors", en: "scissors", vi: "cái kéo" },
      { id: "backpack", en: "backpack", vi: "cặp sách" },
      { id: "globe", en: "globe", vi: "quả địa cầu" },
    ],
  },
  {
    id: "art-music",
    name: { id: "art-and-music", en: "art and music", vi: "vẽ và âm nhạc" },
    emoji: "🎨",
    words: [
      { id: "easel", en: "easel", vi: "giá vẽ" },
      { id: "paint", en: "paint", vi: "màu vẽ" },
      { id: "paintbrush", en: "paintbrush", vi: "cọ vẽ" },
      { id: "paper", en: "paper", vi: "giấy" },
      { id: "glue", en: "glue", vi: "hồ dán" },
      { id: "piano", en: "piano", vi: "đàn piano" },
      { id: "drum", en: "drum", vi: "cái trống" },
      { id: "guitar", en: "guitar", vi: "đàn ghi ta" },
    ],
  },
  {
    id: "playground",
    name: { id: "playground", en: "playground", vi: "sân chơi" },
    emoji: "🛝",
    words: [
      { id: "slide", en: "slide", vi: "cầu trượt" },
      { id: "swing", en: "swing", vi: "xích đu" },
      { id: "seesaw", en: "seesaw", vi: "bập bênh" },
      { id: "sandbox", en: "sandbox", vi: "hố cát" },
      { id: "bucket", en: "bucket", vi: "cái xô" },
      { id: "shovel", en: "shovel", vi: "cái xẻng" },
      { id: "tree", en: "tree", vi: "cái cây" },
      { id: "bench", en: "bench", vi: "ghế dài" },
    ],
  },
];

/** A sunny day at the park: the pond, the flower garden, a picnic. */
export const PARK: SceneTopic[] = [
  {
    id: "pond",
    name: { id: "pond", en: "pond", vi: "hồ nước" },
    emoji: "🦆",
    words: [
      { id: "duck", en: "duck", vi: "con vịt" },
      { id: "boat", en: "boat", vi: "con thuyền" },
      { id: "bridge", en: "bridge", vi: "cây cầu" },
      { id: "frog", en: "frog", vi: "con ếch" },
      { id: "lotus", en: "lotus", vi: "hoa sen" },
      { id: "turtle", en: "turtle", vi: "con rùa" },
      { id: "rock", en: "rock", vi: "hòn đá" },
      { id: "dragonfly", en: "dragonfly", vi: "con chuồn chuồn" },
    ],
  },
  {
    id: "garden",
    name: { id: "flower-garden", en: "flower garden", vi: "vườn hoa" },
    emoji: "🌷",
    words: [
      { id: "flower", en: "flower", vi: "bông hoa" },
      { id: "butterfly", en: "butterfly", vi: "con bướm" },
      { id: "bee", en: "bee", vi: "con ong" },
      { id: "bird", en: "bird", vi: "con chim" },
      { id: "snail", en: "snail", vi: "con ốc sên" },
      { id: "mushroom", en: "mushroom", vi: "cây nấm" },
      { id: "fountain", en: "fountain", vi: "đài phun nước" },
      { id: "watering-can", en: "watering can", vi: "bình tưới" },
    ],
  },
  {
    id: "picnic",
    name: { id: "picnic", en: "picnic", vi: "dã ngoại" },
    emoji: "🧺",
    words: [
      { id: "picnic-basket", en: "picnic basket", vi: "giỏ dã ngoại" },
      { id: "sandwich", en: "sandwich", vi: "bánh mì kẹp" },
      { id: "dog", en: "dog", vi: "con chó" },
      { id: "bicycle", en: "bicycle", vi: "xe đạp" },
      { id: "scooter", en: "scooter", vi: "xe trượt" },
      { id: "umbrella", en: "umbrella", vi: "cái ô" },
      { id: "sun", en: "sun", vi: "mặt trời" },
      { id: "cloud", en: "cloud", vi: "đám mây" },
    ],
  },
];

/** A visit to a friendly clinic: the check-up, the waiting room, the pharmacy. */
export const DOCTOR: SceneTopic[] = [
  {
    id: "checkup",
    name: { id: "check-up-room", en: "check-up room", vi: "phòng khám bệnh" },
    emoji: "🩺",
    words: [
      { id: "doctor", en: "doctor", vi: "bác sĩ" },
      { id: "stethoscope", en: "stethoscope", vi: "ống nghe" },
      { id: "thermometer", en: "thermometer", vi: "nhiệt kế" },
      { id: "scale", en: "scale", vi: "cái cân" },
      { id: "eye-chart", en: "eye chart", vi: "bảng đo mắt" },
      { id: "bandage", en: "bandage", vi: "băng gạc" },
    ],
  },
  {
    id: "waiting",
    name: { id: "waiting-room", en: "waiting room", vi: "phòng chờ" },
    emoji: "🪑",
    words: [
      { id: "nurse", en: "nurse", vi: "cô y tá" },
      { id: "wheelchair", en: "wheelchair", vi: "xe lăn" },
      { id: "first-aid-kit", en: "first aid kit", vi: "hộp cứu thương" },
      { id: "crutches", en: "crutches", vi: "đôi nạng" },
      { id: "fish-tank", en: "fish tank", vi: "bể cá" },
      { id: "mask", en: "mask", vi: "khẩu trang" },
      { id: "tissues", en: "tissues", vi: "khăn giấy" },
    ],
  },
  {
    id: "pharmacy",
    name: { id: "pharmacy", en: "pharmacy", vi: "nhà thuốc" },
    emoji: "💊",
    words: [
      { id: "pharmacist", en: "pharmacist", vi: "dược sĩ" },
      { id: "medicine", en: "medicine", vi: "thuốc" },
      { id: "syrup", en: "syrup", vi: "si rô" },
      { id: "vitamins", en: "vitamins", vi: "vi ta min" },
      { id: "ice-pack", en: "ice pack", vi: "túi chườm lạnh" },
      { id: "ambulance", en: "ambulance", vi: "xe cứu thương" },
    ],
  },
];

/** Place names, said when the child opens a room or a corner of the shop. */
export const PLACE_NAMES: VocabTopic = { id: "places", words: [...ROOMS, ...MARKET, ...SCHOOL, ...PARK, ...DOCTOR].map((r) => r.name) };

export const VOCAB_TOPICS: VocabTopic[] = [BODY_PARTS, ...ROOMS, ...MARKET, ...SCHOOL, ...PARK, ...DOCTOR, PLACE_NAMES, CLOTHES, FRIEND_NAMES];

/** Topics whose things can be found in a 3D scene ("Find the nose!"). */
export const FIND_TOPICS: VocabTopic[] = [BODY_PARTS, ...ROOMS, ...MARKET, ...SCHOOL, ...PARK, ...DOCTOR];

export function wordById(topic: VocabTopic, id: string): VocabWord | undefined {
  return topic.words.find((w) => w.id === id);
}

/** Ids heard so far, from a saved game state (ignores anything unexpected). */
export function heardFromIds(saved: unknown, words: VocabWord[]): string[] {
  const list = (saved as { heard?: unknown } | null)?.heard;
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((id): id is string => typeof id === "string" && words.some((w) => w.id === id)))];
}
