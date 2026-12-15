export interface Feeling {
  id: string;
  emoji: string;
  vi: string;
  en: string;
  /** What we can do with this feeling, said after a right answer. */
  tip: { vi: string; en: string };
}

export const FEELINGS: Feeling[] = [
  { id: "happy", emoji: "😄", vi: "vui", en: "happy", tip: { vi: "Khi vui, mình cười thật tươi!", en: "When we're happy, we smile!" } },
  { id: "sad", emoji: "😢", vi: "buồn", en: "sad", tip: { vi: "Khi buồn, mình tìm một cái ôm nhé!", en: "When we're sad, a hug helps!" } },
  { id: "angry", emoji: "😠", vi: "tức giận", en: "angry", tip: { vi: "Khi tức giận, mình hít thở thật sâu nhé!", en: "When we're angry, we take a deep breath!" } },
  { id: "scared", emoji: "😨", vi: "sợ hãi", en: "scared", tip: { vi: "Khi sợ, mình tìm bố mẹ nhé!", en: "When we're scared, we find mom or dad!" } },
  { id: "surprised", emoji: "😮", vi: "ngạc nhiên", en: "surprised", tip: { vi: "Khi ngạc nhiên, mắt mình mở thật to!", en: "When we're surprised, our eyes open wide!" } },
  { id: "sleepy", emoji: "😴", vi: "buồn ngủ", en: "sleepy", tip: { vi: "Khi buồn ngủ, mình đi ngủ thôi!", en: "When we're sleepy, it's time for bed!" } },
];

export interface Situation {
  id: string;
  emoji: string;
  feeling: string;
  vi: string;
  en: string;
}

export const SITUATIONS: Situation[] = [
  { id: "gift", emoji: "🎁", feeling: "happy", vi: "Bé được tặng quà sinh nhật. Bé thấy thế nào?", en: "You get a birthday present. How do you feel?" },
  { id: "park", emoji: "🎠", feeling: "happy", vi: "Bé được đi công viên với bố mẹ. Bé thấy thế nào?", en: "You go to the park with mom and dad. How do you feel?" },
  { id: "broken", emoji: "🧸", feeling: "sad", vi: "Gấu bông của bé bị rách. Bé thấy thế nào?", en: "Your teddy bear is torn. How do you feel?" },
  { id: "grab", emoji: "🚂", feeling: "angry", vi: "Bạn giật mất đồ chơi của bé. Bé thấy thế nào?", en: "A friend grabs your toy. How do you feel?" },
  { id: "thunder", emoji: "⛈️", feeling: "scared", vi: "Trời có sấm to quá! Bé thấy thế nào?", en: "There's loud thunder! How do you feel?" },
  { id: "bunny", emoji: "🐰", feeling: "surprised", vi: "Một chú thỏ nhảy ra từ chiếc hộp! Bé thấy thế nào?", en: "A bunny jumps out of a box! How do you feel?" },
  { id: "late", emoji: "🌙", feeling: "sleepy", vi: "Đã khuya rồi, bé ngáp mãi. Bé thấy thế nào?", en: "It's late and you keep yawning. How do you feel?" },
];

export const feelingById = (id: string) => FEELINGS.find((f) => f.id === id)!;
export const situationById = (id: string) => SITUATIONS.find((s) => s.id === id)!;
