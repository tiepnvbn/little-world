export interface Tool {
  id: string;
  emoji: string;
  vi: string;
  /** With its article, as said in a sentence: "a key", "scissors". */
  en: string;
  /** What it is for: "cắt giấy" / "cut paper". */
  useVi: string;
  useEn: string;
  /** A picture of the job it does (paper for scissors, rain for an umbrella), shown with the question. */
  cue: string;
}

const tool = (id: string, emoji: string, vi: string, en: string, useVi: string, useEn: string, cue: string): Tool => ({ id, emoji, vi, en, useVi, useEn, cue });

/** Everyday things and what they are for. Unicode 6–11 emojis so older tablets show them. */
export const TOOLS: Tool[] = [
  tool("scissors", "✂️", "cái kéo", "scissors", "cắt giấy", "cut paper", "📄"),
  tool("umbrella", "☂️", "cái ô", "an umbrella", "che mưa", "stay dry in the rain", "🌧️"),
  tool("spoon", "🥄", "cái thìa", "a spoon", "xúc cơm ăn", "eat our food", "🍚"),
  tool("key", "🔑", "chìa khoá", "a key", "mở cửa", "open the door", "🔒"),
  tool("crayon", "🖍️", "bút sáp", "a crayon", "tô màu", "color a picture", "🎨"),
  tool("soap", "🧼", "xà phòng", "soap", "rửa tay", "wash our hands", "👐"),
  tool("bed", "🛏️", "cái giường", "a bed", "nằm ngủ", "sleep at night", "😴"),
  tool("phone", "📱", "điện thoại", "a phone", "gọi cho bà", "call grandma", "👵"),
  tool("broom", "🧹", "cái chổi", "a broom", "quét nhà", "sweep the floor", "🍂"),
  tool("clock", "⏰", "đồng hồ", "a clock", "xem giờ", "tell the time", "⌛"),
  tool("backpack", "🎒", "ba lô", "a backpack", "đựng sách vở", "carry our books", "📚"),
  tool("bike", "🚲", "xe đạp", "a bike", "đạp đi chơi", "ride to the park", "🏞️"),
  tool("bulb", "💡", "bóng đèn", "a light bulb", "chiếu sáng căn phòng", "light up the room", "🛋️"),
  tool("gloves", "🧤", "găng tay", "gloves", "giữ ấm đôi tay", "keep our hands warm", "🥶"),
  tool("pencil", "✏️", "bút chì", "a pencil", "viết chữ", "write letters", "🔤"),
  tool("flashlight", "🔦", "đèn pin", "a flashlight", "soi sáng trong bóng tối", "see in the dark", "🌃"),
  tool("pan", "🍳", "cái chảo", "a pan", "rán trứng", "fry an egg", "🥚"),
  tool("tv", "📺", "ti vi", "a TV", "xem phim hoạt hình", "watch cartoons", "🎬"),
  tool("basket", "🧺", "cái giỏ", "a basket", "đựng hoa quả", "carry fruit", "🍎"),
  tool("door", "🚪", "cánh cửa", "a door", "ra vào nhà", "go in and out of the house", "🏠"),
  tool("glasses", "👓", "cặp kính", "glasses", "nhìn cho rõ", "see clearly", "👀"),
  tool("extinguisher", "🧯", "bình cứu hoả", "a fire extinguisher", "dập lửa", "put out a fire", "🔥"),
  tool("helmet", "⛑️", "mũ bảo hiểm", "a helmet", "bảo vệ cái đầu", "protect our head", "🏍️"),
  tool("hammer", "🔨", "cái búa", "a hammer", "đóng đinh", "hammer nails", "🔩"),
  tool("camera", "📷", "máy ảnh", "a camera", "chụp ảnh", "take photos", "🌄"),
  tool("shower", "🚿", "vòi hoa sen", "a shower", "tắm cho sạch", "get clean", "🛁"),
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id)!;
/**
 * Things that do the asked job too, so they are never offered beside the answer:
 * a phone also takes photos, a torch also lights up a room.
 */
const ALSO_DOES: Record<string, string[]> = {
  flashlight: ["bulb"],
  bulb: ["flashlight"],
  pencil: ["crayon"],
  crayon: ["pencil"],
  camera: ["phone"],
  tv: ["phone"],
  clock: ["phone"],
  backpack: ["basket"],
  basket: ["backpack"],
  key: ["door"],
  door: ["key"],
  soap: ["shower"],
  shower: ["soap"],
};
/** Would `other` also be a right answer to what `id` is for? */
export const alsoDoes = (id: string, other: string) => !!ALSO_DOES[id]?.includes(other);

/** The English name without its article, for word cards: "key". */
export const bareEn = (t: Tool) => t.en.replace(/^(a|an) /, "");
