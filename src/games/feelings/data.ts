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
  /** Feelings a child could just as well have here: never offered as a wrong answer. */
  alsoFits?: string[];
  vi: string;
  en: string;
}

export const SITUATIONS: Situation[] = [
  { id: "gift", emoji: "🎁", feeling: "happy", alsoFits: ["surprised"], vi: "Bé được tặng quà sinh nhật. Bé thấy thế nào?", en: "You get a birthday present. How do you feel?" },
  { id: "park", emoji: "🎠", feeling: "happy", alsoFits: ["surprised"], vi: "Bé được đi công viên với bố mẹ. Bé thấy thế nào?", en: "You go to the park with mom and dad. How do you feel?" },
  { id: "broken", emoji: "🧸", feeling: "sad", alsoFits: ["angry"], vi: "Gấu bông của bé bị rách. Bé thấy thế nào?", en: "Your teddy bear is torn. How do you feel?" },
  { id: "grab", emoji: "🚂", feeling: "angry", alsoFits: ["sad"], vi: "Bạn giật mất đồ chơi của bé. Bé thấy thế nào?", en: "A friend grabs your toy. How do you feel?" },
  { id: "thunder", emoji: "⛈️", feeling: "scared", alsoFits: ["surprised"], vi: "Trời có sấm to quá! Bé thấy thế nào?", en: "There's loud thunder! How do you feel?" },
  { id: "bunny", emoji: "🐰", feeling: "surprised", alsoFits: ["happy", "scared"], vi: "Một chú thỏ nhảy ra từ chiếc hộp! Bé thấy thế nào?", en: "A bunny jumps out of a box! How do you feel?" },
  { id: "late", emoji: "🌙", feeling: "sleepy", vi: "Đã khuya rồi, bé ngáp mãi. Bé thấy thế nào?", en: "It's late and you keep yawning. How do you feel?" },
  { id: "icecream", emoji: "🍦", feeling: "happy", vi: "Bé được ăn kem mát lạnh. Bé thấy thế nào?", en: "You get a yummy ice cream. How do you feel?" },
  { id: "grandma", emoji: "👵", feeling: "happy", alsoFits: ["surprised"], vi: "Bà đến chơi và ôm bé thật chặt. Bé thấy thế nào?", en: "Grandma comes and gives you a big hug. How do you feel?" },
  { id: "balloon", emoji: "🎈", feeling: "sad", alsoFits: ["surprised", "angry"], vi: "Quả bóng bay của bé bay mất lên trời. Bé thấy thế nào?", en: "Your balloon floats away into the sky. How do you feel?" },
  { id: "dropped", emoji: "🍨", feeling: "sad", alsoFits: ["angry", "surprised"], vi: "Cây kem của bé rơi xuống đất. Bé thấy thế nào?", en: "Your ice cream falls on the ground. How do you feel?" },
  { id: "tower", emoji: "🧱", feeling: "angry", alsoFits: ["sad"], vi: "Bạn làm đổ tháp gạch bé vừa xếp xong. Bé thấy thế nào?", en: "A friend knocks down the tower you just built. How do you feel?" },
  { id: "pushed", emoji: "🏃", feeling: "angry", alsoFits: ["sad"], vi: "Bạn chen lên trước, không cho bé đến lượt. Bé thấy thế nào?", en: "A friend cuts in front and you don't get a turn. How do you feel?" },
  { id: "spider", emoji: "🕷️", feeling: "scared", alsoFits: ["surprised"], vi: "Có một con nhện to trên tường. Bé thấy thế nào?", en: "There's a big spider on the wall. How do you feel?" },
  { id: "dark", emoji: "🌑", feeling: "scared", vi: "Mất điện, phòng tối om. Bé thấy thế nào?", en: "The lights go out and the room is dark. How do you feel?" },
  { id: "party", emoji: "🎉", feeling: "surprised", alsoFits: ["happy"], vi: "Mọi người bỗng hô: Chúc mừng sinh nhật! Bé thấy thế nào?", en: "Everyone jumps out and shouts: Happy birthday! How do you feel?" },
  { id: "fireworks", emoji: "🎆", feeling: "surprised", alsoFits: ["scared", "happy"], vi: "Pháo hoa bỗng nổ bùm trên trời. Bé thấy thế nào?", en: "Fireworks suddenly go boom in the sky. How do you feel?" },
  { id: "bath", emoji: "🛌", feeling: "sleepy", vi: "Tắm xong, bé nằm trong chăn ấm nghe kể chuyện. Bé thấy thế nào?", en: "After your bath, you snuggle in a warm bed for a story. How do you feel?" },
];

export const feelingById = (id: string) => FEELINGS.find((f) => f.id === id)!;
export const situationById = (id: string) => SITUATIONS.find((s) => s.id === id)!;
