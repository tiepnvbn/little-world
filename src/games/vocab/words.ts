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

export const VOCAB_TOPICS: VocabTopic[] = [BODY_PARTS];

export function wordById(topic: VocabTopic, id: string): VocabWord | undefined {
  return topic.words.find((w) => w.id === id);
}

/** Ids heard so far, from a saved game state (ignores anything unexpected). */
export function heardFrom(saved: unknown, topic: VocabTopic): string[] {
  const list = (saved as { heard?: unknown } | null)?.heard;
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((id): id is string => typeof id === "string" && !!wordById(topic, id)))];
}
