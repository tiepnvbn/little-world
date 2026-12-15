export interface Tool {
  id: string;
  emoji: string;
  vi: string;
  /** With its article, as said in a sentence: "a key", "scissors". */
  en: string;
  /** What it is for: "cắt giấy" / "cut paper". */
  useVi: string;
  useEn: string;
}

const tool = (id: string, emoji: string, vi: string, en: string, useVi: string, useEn: string): Tool => ({ id, emoji, vi, en, useVi, useEn });

/** Everyday things and what they are for. Unicode 6–11 emojis so older tablets show them. */
export const TOOLS: Tool[] = [
  tool("scissors", "✂️", "cái kéo", "scissors", "cắt giấy", "cut paper"),
  tool("umbrella", "☂️", "cái ô", "an umbrella", "che mưa", "stay dry in the rain"),
  tool("spoon", "🥄", "cái thìa", "a spoon", "xúc cơm ăn", "eat our food"),
  tool("key", "🔑", "chìa khoá", "a key", "mở cửa", "open the door"),
  tool("crayon", "🖍️", "bút sáp", "a crayon", "tô màu", "color a picture"),
  tool("soap", "🧼", "xà phòng", "soap", "rửa tay", "wash our hands"),
  tool("bed", "🛏️", "cái giường", "a bed", "nằm ngủ", "sleep at night"),
  tool("phone", "📱", "điện thoại", "a phone", "gọi cho bà", "call grandma"),
  tool("broom", "🧹", "cái chổi", "a broom", "quét nhà", "sweep the floor"),
  tool("clock", "⏰", "đồng hồ", "a clock", "xem giờ", "tell the time"),
  tool("backpack", "🎒", "ba lô", "a backpack", "đựng sách vở", "carry our books"),
  tool("bike", "🚲", "xe đạp", "a bike", "đạp đi chơi", "ride to the park"),
  tool("bulb", "💡", "bóng đèn", "a light bulb", "chiếu sáng căn phòng", "light up the room"),
  tool("gloves", "🧤", "găng tay", "gloves", "giữ ấm đôi tay", "keep our hands warm"),
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id)!;
/** The English name without its article, for word cards: "key". */
export const bareEn = (t: Tool) => t.en.replace(/^(a|an) /, "");
