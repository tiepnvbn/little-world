/**
 * Picture-word vocabulary for the "tap a thing, hear its English name" lessons.
 * Each topic (my body, at home, at the supermarket, at the playground...) is a
 * list of words; a lesson renders the topic's scene and speaks the word that
 * was tapped. Voice lines are listed from `VOCAB_TOPICS` in phrases.ts /
 * phrases-en.ts, so adding a topic here and recording it is all it takes.
 */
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

/** A room of the house: its name is a word too ("Kitchen!"), then the things in it. */
export interface RoomTopic extends VocabTopic {
  name: VocabWord;
  emoji: string;
}

export const ROOMS: RoomTopic[] = [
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

/** Room names, said when the child opens a room. */
export const ROOM_NAMES: VocabTopic = { id: "rooms", words: ROOMS.map((r) => r.name) };

export const VOCAB_TOPICS: VocabTopic[] = [BODY_PARTS, ...ROOMS, ROOM_NAMES];

export function wordById(topic: VocabTopic, id: string): VocabWord | undefined {
  return topic.words.find((w) => w.id === id);
}

/** Ids heard so far, from a saved game state (ignores anything unexpected). */
export function heardFromIds(saved: unknown, words: VocabWord[]): string[] {
  const list = (saved as { heard?: unknown } | null)?.heard;
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((id): id is string => typeof id === "string" && words.some((w) => w.id === id)))];
}
