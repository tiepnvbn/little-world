import { ANIMALS } from "@/games/animal-sounds/data";
import { COLORS } from "@/games/color-matching/data";
import { FEELINGS } from "@/games/feelings/data";
import { SPOTS } from "@/games/position/data";
import { LETTERS } from "@/games/alphabet/letters";
import { DEEDS } from "@/games/safety/data";
import { allWords } from "@/games/english/vocab";
import { BLEND_WORDS } from "@/games/english/blend";
import { VOCAB_TOPICS } from "@/games/vocab/words";
import { HABITS } from "@/games/habits/data";
import { JOBS, SITUATIONS, THINGS } from "@/games/explore/data";
import { BASES, NUMBER_VI, TONES, VN_LETTERS, vnLetter } from "@/games/grade1/data";
import type { SkillId } from "./mastery";

/** How the parent report names a skill and its items, and what to try together off-screen. */
export interface ItemLabel {
  text: string;
  emoji?: string;
  hex?: string;
}

export interface SkillInfo {
  title: string;
  icon: string;
  /** How many things there are to know, when the list is fixed. */
  total?: number;
  /** "con vật", "màu"... for "Bé đã biết 8/12 con vật". */
  unit: string;
  label(item: string): ItemLabel;
  /** One idea for playing with this item away from the screen. */
  tip(item: string): string;
}

const ENGLISH = new Map<string, { en: string; vi: string; emoji?: string }>();
for (const t of VOCAB_TOPICS) for (const w of t.words) ENGLISH.set(w.id, w);
for (const w of allWords()) ENGLISH.set(w.id, w);
for (const b of BLEND_WORDS) ENGLISH.set(b.word, { en: b.word, vi: b.vi, emoji: b.emoji });

/** Number skills of the twelve-week path: what each is called, and how to practise it at home. */
const MATH_LABEL: Record<string, [label: string, tip: string]> = {
  order: ["số liền trước, liền sau (đến 10)", "Leo cầu thang cùng bé: bố mẹ đếm một số, bé đếm số ngay sau."],
  order20: ["số liền trước, liền sau (đến 20)", "Mở lịch, chỉ một ngày và hỏi bé: ngày mai là ngày mấy?"],
  compare: ["so sánh số", "Mỗi người bốc một nắm hạt, đếm rồi hỏi bé: ai có nhiều hơn?"],
  ...Object.fromEntries(
    [2, 3, 4, 5, 6, 7, 8, 9, 10].map((n): [string, [string, string]] => [`split${n}`, [`tách số ${n}`, `Giấu ${n} nắp chai vào hai tay, mở một tay và để bé đoán tay kia có mấy cái.`]]),
  ),
  add5: ["cộng trong phạm vi 5", "Lúc ăn, hỏi bé: con có 2 miếng, mẹ cho thêm 1 miếng, con có mấy miếng?"],
  add10: ["cộng trong phạm vi 10", "Chơi hai con xúc xắc: bé cộng số chấm của hai con."],
  sub5: ["trừ trong phạm vi 5", "Bày 5 quả nho, bé ăn 2 quả rồi đếm xem còn mấy quả."],
  sub10: ["trừ trong phạm vi 10", "Xếp 10 khối gỗ, lấy đi vài khối và hỏi bé còn lại mấy khối."],
};

const num = (item: string) => Number(item);

export const SKILL_INFO: Record<SkillId, SkillInfo> = {
  animals: {
    title: "Nhận biết con vật",
    icon: "🐾",
    total: ANIMALS.length,
    unit: "con vật",
    label: (id) => {
      const a = ANIMALS.find((x) => x.id === id);
      return { text: a?.name ?? id, emoji: a?.emoji };
    },
    tip: (id) => {
      const a = ANIMALS.find((x) => x.id === id);
      return a ? `Đọc truyện hoặc xem tranh, chỉ vào ${a.name} và hỏi bé: "Con gì kêu ${a.sound}?"` : "";
    },
  },
  colors: {
    title: "Màu sắc",
    icon: "🎨",
    total: COLORS.length,
    unit: "màu",
    label: (id) => {
      const c = COLORS.find((x) => x.id === id);
      return { text: c ? `màu ${c.name}` : id, hex: c?.hex };
    },
    tip: (id) => {
      const c = COLORS.find((x) => x.id === id);
      return c ? `Thi tìm đồ vật màu ${c.name} trong nhà: ai tìm được nhiều hơn?` : "";
    },
  },
  numbers: {
    title: "Đếm số",
    icon: "🔢",
    total: 20,
    unit: "số",
    label: (id) => ({ text: `số ${id}` }),
    tip: (id) => `Khi dọn bàn ăn, nhờ bé lấy đúng ${NUMBER_VI[num(id)] ?? id} cái thìa và đếm to cùng bé.`,
  },
  feelings: {
    title: "Cảm xúc",
    icon: "😊",
    total: FEELINGS.length,
    unit: "cảm xúc",
    label: (id) => {
      const f = FEELINGS.find((x) => x.id === id);
      return { text: f?.vi ?? id, emoji: f?.emoji };
    },
    tip: (id) => {
      const f = FEELINGS.find((x) => x.id === id);
      return f ? `Khi đọc truyện, hỏi bé: "Bạn ấy đang ${f.vi} phải không? Vì sao nhỉ?"` : "";
    },
  },
  position: {
    title: "Trên, dưới, trong, cạnh",
    icon: "📦",
    total: SPOTS.length,
    unit: "vị trí",
    label: (id) => ({ text: SPOTS.find((x) => x.id === id)?.vi ?? id }),
    tip: (id) => {
      const s = SPOTS.find((x) => x.id === id);
      return s ? `Chơi trốn tìm gấu bông: "Gấu đang ở ${s.vi} cái ghế, bé tìm đi!"` : "";
    },
  },
  letters: {
    title: "Chữ cái tiếng Anh",
    icon: "🔤",
    total: LETTERS.length,
    unit: "chữ",
    label: (id) => ({ text: id.toUpperCase() }),
    tip: (id) => `Đi đường, cùng bé tìm chữ ${id.toUpperCase()} trên biển hiệu và bao bì.`,
  },
  english: {
    title: "Từ tiếng Anh",
    icon: "🇬🇧",
    unit: "từ",
    label: (id) => {
      const w = ENGLISH.get(id);
      return { text: w ? `${w.en} · ${w.vi}` : id, emoji: w?.emoji };
    },
    tip: (id) => {
      const w = ENGLISH.get(id);
      return w ? `Khi thấy ${w.vi} ngoài đời, hỏi bé: "Tiếng Anh gọi là gì nhỉ?" (${w.en})` : "";
    },
  },
  safety: {
    title: "An toàn và ngoan",
    icon: "🛡️",
    total: DEEDS.length,
    unit: "điều",
    label: (id) => {
      const d = DEEDS.find((x) => x.id === id);
      return { text: d ? (d.good ? d.vi : `không ${d.vi}`) : id };
    },
    tip: (id) => {
      const d = DEEDS.find((x) => x.id === id);
      return d ? `Hỏi lại bé lúc thích hợp: "Mình có nên ${d.vi} không?" rồi khen khi bé trả lời đúng.` : "";
    },
  },
  tracing: {
    title: "Tô chữ số, chữ cái",
    icon: "✏️",
    unit: "nét chữ",
    label: (id) => ({ text: id }),
    tip: (id) => `Cho bé viết ${/\d/.test(id) ? "số" : "chữ"} ${id} bằng ngón tay lên khay cát hoặc bột.`,
  },
  vnletters: {
    title: "Chữ cái tiếng Việt",
    icon: "🅰️",
    total: VN_LETTERS.length,
    unit: "chữ",
    label: (id) => ({ text: id, emoji: vnLetter(id).emoji }),
    tip: (id) => `Đọc truyện cùng bé, chỉ vào chữ ${id} và đọc "${vnLetter(id).name}", rồi tìm thêm chữ ${id} khác trên trang.`,
  },
  tones: {
    title: "Dấu thanh và đánh vần",
    icon: "✍️",
    total: BASES.length * TONES.length,
    unit: "tiếng",
    label: (id) => ({ text: id }),
    tip: (id) => `Viết tiếng "${id}" lên giấy, cùng bé đánh vần to rồi tìm một từ có tiếng đó.`,
  },
  reading: {
    title: "Ghép vần và đọc tiếng",
    icon: "🧩",
    unit: "vần, tiếng",
    label: (id) => ({ text: id }),
    tip: (id) => `Viết "${id}" thật to lên giấy, cùng bé đọc rồi tìm "${id}" trong một quyển truyện.`,
  },
  math1: {
    title: "Toán chuẩn bị lớp 1",
    icon: "➕",
    total: Object.keys(MATH_LABEL).length,
    unit: "kỹ năng",
    label: (id) => ({ text: MATH_LABEL[id]?.[0] ?? id }),
    tip: (id) => MATH_LABEL[id]?.[1] ?? "",
  },
  habits: {
    title: "Thói quen tự phục vụ",
    icon: "🦷",
    total: HABITS.length,
    unit: "thói quen",
    label: (id) => {
      const h = HABITS.find((x) => x.id === id);
      return { text: h?.title.vi ?? id, emoji: h?.icon };
    },
    tip: (id) => {
      const h = HABITS.find((x) => x.id === id);
      return h ? `Hôm nay để bé tự làm "${h.title.vi.toLowerCase()}", bố mẹ chỉ nhắc từng bước như trong trò chơi.` : "";
    },
  },
  kindness: {
    title: "Ứng xử với mọi người",
    icon: "🤝",
    total: SITUATIONS.length,
    unit: "tình huống",
    label: (id) => {
      const x = SITUATIONS.find((s) => s.id === id);
      return { text: x ? x.why.vi.replace(/^Đúng rồi! /, "") : id, emoji: x?.choices.find((c) => c.good)?.emoji };
    },
    tip: (id) => {
      const x = SITUATIONS.find((s) => s.id === id);
      return x ? `Đóng vai cùng bé: "${x.ask.vi}" rồi để bé tự trả lời.` : "";
    },
  },
  science: {
    title: "Chìm hay nổi",
    icon: "⛵",
    total: THINGS.length,
    unit: "đồ vật",
    label: (id) => {
      const x = THINGS.find((t) => t.id === id);
      return { text: x ? `${x.vi}: ${x.floats ? "nổi" : "chìm"}` : id, emoji: x?.emoji };
    },
    tip: (id) => {
      const x = THINGS.find((t) => t.id === id);
      return x ? `Lúc tắm, cho bé đoán rồi thả thử ${x.vi} (hoặc đồ tương tự) vào chậu nước.` : "";
    },
  },
  jobs: {
    title: "Nghề nghiệp",
    icon: "👩‍⚕️",
    total: JOBS.length,
    unit: "nghề",
    label: (id) => {
      const x = JOBS.find((j) => j.id === id);
      return { text: x?.name.vi ?? id, emoji: x?.person };
    },
    tip: (id) => {
      const x = JOBS.find((j) => j.id === id);
      return x ? `Khi gặp ${x.name.vi} ngoài đời, hỏi bé: "${x.ask.vi}"` : "";
    },
  },
};
