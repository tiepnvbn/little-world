import { parseSyllable, type ToneId } from "./syllable";

/**
 * "12 tuần vào lớp 1": the whole content of the path. Twelve weeks of six
 * lessons: five days that each bring one small new thing (a letter, a sound or
 * a rime; writing; numbers), then a day to read a tiny story and look back.
 *
 * Letters come in the order first-grade books use, roughly. Every word, sentence and
 * story only uses letters, rimes and tone marks met up to that day
 * (plan.test.ts checks this), so a child can really read them.
 */
export type MathKind = "count" | "find" | "next" | "prev" | "more" | "less" | "sign" | "split" | "add" | "sub" | "teen";

/** Rounds of one kind: numbers from `lo` to `hi` (split: which numbers to take apart; add / sub: largest number). */
export interface MathPart {
  kind: MathKind;
  lo: number;
  hi: number;
  rounds: number;
}

export interface Unit {
  /** 1–60. */
  n: number;
  /** New letters, clusters or rimes. */
  graphemes: string[];
  tones: ToneId[];
  /** Syllables to put together. */
  build: string[];
  /** A sentence to read aloud. */
  sentence?: string;
  /** What to trace: "~ngang" strokes, letters, digits. */
  trace: string[];
  math: MathPart[];
}

const m = (kind: MathKind, lo: number, hi: number, rounds: number): MathPart => ({ kind, lo, hi, rounds });
const words = (s: string) => (s ? s.split(" ") : []);

type Row = [graphemes: string, build: string, sentence: string, trace: string, math: MathPart[], tones?: ToneId[]];

const ROWS: Row[] = [
  // Week 1
  ["a b", "ba", "", "~ngang ~so a 1", [m("count", 1, 3, 8)]],
  ["c", "ca ba", "", "~khuyet-tren b 1 2", [m("find", 1, 3, 4), m("count", 1, 3, 4)]],
  ["", "bà bá cá cà", "", "~xien-trai ~xien-phai a 3", [m("count", 1, 4, 4), m("find", 1, 4, 4)], ["huyen", "sac"]],
  ["o", "bò cò có", "bà có bò", "~cong c o 4", [m("count", 2, 5, 4), m("find", 1, 5, 4)]],
  // Nothing new: the week's letters all together.
  ["", "bó bò cá bà", "cò có cá", "~cong-kin o c 5", [m("count", 1, 5, 4), m("find", 1, 5, 4)]],
  // Week 2
  ["ô", "bố cô bồ", "bố có cá", "o ô 6 6", [m("count", 3, 6, 4), m("find", 1, 6, 4)]],
  ["ơ", "bơ cờ bờ", "bà có bơ", "o ơ 7 7", [m("count", 4, 7, 4), m("find", 1, 7, 4)]],
  ["", "cỏ cổ bổ", "bò có cỏ", "a c o 8", [m("count", 5, 8, 4), m("find", 2, 8, 4)], ["hoi"]],
  ["", "cọ bọ bộ", "bố có cọ", "b ô ơ 9", [m("count", 6, 9, 4), m("find", 3, 9, 4)], ["nang"]],
  ["", "cỗ bã cỡ", "cô bó cỏ", "~moc-hai-dau ô 1 0", [m("count", 6, 10, 4), m("find", 4, 10, 4)], ["nga"]],
  // Week 3
  ["e", "bé bè be", "bé có bơ", "e e b 2", [m("next", 1, 5, 8)]],
  ["ê", "bế bê bể", "bà bế bé", "e ê b 3", [m("next", 1, 10, 8)]],
  ["d", "dê dế da", "dê có cỏ", "~moc-nguoc d d 4", [m("prev", 1, 5, 8)]],
  ["đ", "đá đò đỗ", "dê ở bờ đê", "d đ đ 5", [m("prev", 1, 10, 8)]],
  ["i", "bi bí đi dì", "bé đi đò", "~moc-nguoc i i 6", [m("next", 1, 10, 4), m("prev", 1, 10, 4)]],
  // Week 4
  ["l", "lá lê lọ lò", "bé có lá cờ", "~khuyet-tren l l 7", [m("more", 1, 5, 4), m("less", 1, 5, 4)]],
  ["h", "hổ hồ hè ho", "hổ ở bờ hồ", "~moc-hai-dau h h 8", [m("more", 1, 10, 4), m("less", 1, 10, 4)]],
  ["k", "kẻ kể kê", "cô kẻ, bé kẻ", "h k k 9", [m("sign", 1, 5, 8)]],
  ["n", "nơ no nó nô", "bé có nơ đỏ", "~moc-xuoi n n 0", [m("sign", 1, 10, 8)]],
  ["m", "mẹ má mơ mỏ", "mẹ đi bộ ở bờ hồ", "n m m 1", [m("sign", 1, 10, 4), m("more", 1, 10, 2), m("count", 5, 10, 2)]],
  // Week 5
  ["u", "mũ đủ dù cũ", "bé có mũ đỏ", "i u u 2", [m("split", 2, 3, 6), m("count", 1, 5, 2)]],
  ["ư", "dữ hư cử", "hổ dữ, dê lo", "u ư ư 3", [m("split", 4, 4, 8)]],
  ["t", "tô tổ tủ to", "bé tô lá cờ đỏ", "i t t 4", [m("split", 5, 5, 8)]],
  ["v", "vé vở vẽ về", "bé vẽ lá cờ", "~moc-xuoi v v 5", [m("split", 3, 5, 8)]],
  ["r", "rổ rễ rủ ra", "bà có rổ lê to", "r r v 6", [m("split", 4, 5, 6), m("next", 1, 10, 2)]],
  // Week 6
  ["s", "sò sổ số sợ", "sư tử to, sư tử dữ", "r s s 7", [m("split", 6, 6, 8)]],
  ["x", "xe xô xa xé", "bố có xe đỏ", "c x x 8", [m("split", 7, 7, 8)]],
  ["g", "gà gỗ gõ ga", "bé có gà gỗ", "~khuyet-duoi g g 9", [m("split", 8, 8, 8)]],
  ["p ph", "phở phố phà phi", "phố có phở bò", "n p p h", [m("split", 9, 9, 8)]],
  ["y", "bộ vở xe sò", "mẹ là y tá", "u y y 0", [m("split", 10, 10, 8)]],
  // Week 7
  ["th", "thỏ thư thợ thả", "thỏ đi thi vẽ", "t h t h o", [m("add", 2, 3, 8)]],
  ["nh", "nhà nho nhỏ nhẹ", "nhà bà có nho", "n h a 1", [m("add", 2, 4, 8)]],
  ["ch", "chó chợ chú cho", "chú chó đi chợ", "c h o 2", [m("add", 3, 5, 8)]],
  ["kh", "khỉ khế kho khô", "khỉ có khế to", "k h i 3", [m("add", 3, 5, 5), m("split", 4, 5, 3)]],
  ["tr", "tre trà trẻ trê", "trẻ nhỏ đi bộ về nhà", "t r e 4", [m("add", 2, 5, 5), m("sign", 1, 10, 3)]],
  // Week 8
  ["ng", "ngô ngủ ngã ngõ", "bé ngủ ở nhà bà", "n g ô 5", [m("sub", 2, 3, 8)]],
  ["gh ngh", "ghế ghi nghe nghỉ", "bé nghỉ ở ghế gỗ", "g h i 6", [m("sub", 2, 4, 8)]],
  ["gi", "giỏ giá giò giỗ", "bà có giỏ cá to", "g i o 7", [m("sub", 3, 5, 8)]],
  ["q qu", "quà quê quả quạ", "bà cho bé quà quê", "q q u a", [m("sub", 3, 5, 5), m("add", 3, 5, 3)]],
  ["ă â", "nghé khỉ nhà quả", "nghé đi ra bờ đê", "a ă â 8", [m("sub", 2, 5, 4), m("add", 2, 5, 4)]],
  // Week 9
  ["an", "bàn đàn bạn nhãn", "bé đàn cho bà nghe", "b a n 9", [m("add", 4, 6, 8)]],
  ["ăn ân", "khăn ăn cân chân", "bé ăn na, bà cân cá", "ă n â n", [m("add", 5, 7, 8)]],
  ["on ôn", "con nón bốn tròn", "con có bốn hòn bi", "c o n 4", [m("add", 6, 8, 8)]],
  ["en in", "đèn kèn pin chín", "bé có đèn pin đỏ", "p i n 9", [m("add", 7, 9, 8)]],
  ["am ôm", "cam tám tôm ôm", "bà cho bé tám quả cam", "c a m 8", [m("add", 8, 10, 8)]],
  // Week 10
  ["ai oi", "tai gái voi còi", "voi con có hai cái tai to", "v o i 2", [m("sub", 4, 6, 8)]],
  ["ao eo", "sao áo mèo kẹo", "mèo trèo cao, chào bé", "m e o 3", [m("sub", 5, 7, 8)]],
  ["ay ây", "tay bay cây váy", "máy bay bay qua cây", "c â y 1", [m("sub", 6, 8, 8)]],
  ["au âu", "rau cau gấu trâu", "trâu ăn cỏ, gấu ăn rau", "g â u 5", [m("sub", 7, 9, 8)]],
  ["ua ưa", "cua rùa dưa sữa", "rùa và cua đi mua sữa", "c u a 6", [m("sub", 8, 10, 8)]],
  // Week 11
  ["at ac", "hát bát bác nhạc", "bác sĩ hát, bé hát theo", "h a t 1 1", [m("teen", 11, 13, 8)]],
  ["oc ôc", "cốc ốc sóc học", "sóc nâu học đọc", "s o c 1 2", [m("teen", 11, 15, 8)]],
  ["ong ông", "ong bóng ông bông", "ong bay ra bông hồng", "o n g 1 5", [m("teen", 13, 17, 8)]],
  ["anh inh", "bánh chanh kính xinh", "bánh chanh nhỏ xinh xinh", "x i n h 7", [m("teen", 15, 20, 8)]],
  ["ach ich", "sách lịch cách thích", "bé thích đọc sách", "l i c h 2 0", [m("next", 10, 20, 4), m("teen", 11, 20, 4)]],
  // Week 12
  ["ang", "vàng làng bảng mang", "cả làng có lúa vàng", "b a n g", [m("add", 5, 10, 4), m("sub", 5, 10, 4)]],
  ["ôi ơi", "tôi đội chơi bơi", "tôi và bạn chơi ở sân", "c h ơ i", [m("split", 6, 10, 4), m("sign", 1, 10, 4)]],
  ["em êm", "em kem đếm đêm", "em ăn kem, chị đếm sao", "e m ê m", [m("teen", 11, 20, 4), m("prev", 10, 20, 4)]],
  ["it ut", "vịt bút mít hút", "vịt con có bút chì", "b u t 1 0", [m("add", 5, 10, 4), m("split", 7, 10, 4)]],
  ["", "bạn cô học sách bút", "em chào cô giáo, em chào các bạn", "e m h o c", [m("add", 5, 10, 3), m("sub", 5, 10, 3), m("sign", 1, 10, 2)]],
];

export const UNITS: Unit[] = ROWS.map(([g, build, sentence, trace, math, tones], i) => ({
  n: i + 1,
  graphemes: words(g),
  tones: tones ?? [],
  build: words(build),
  sentence: sentence || undefined,
  trace: words(trace),
  math,
}));

// --- Words with a picture -------------------------------------------------------------

export interface PicWord {
  word: string;
  emoji: string;
  /** Pictures of one group are never offered together (two people, two bowls...). */
  group?: string;
}

const pw = (word: string, emoji: string, group?: string): PicWord => ({ word, emoji, group });

export const PIC_WORDS: PicWord[] = [
  pw("ba", "👨", "people"), pw("bà", "👵", "people"), pw("cá", "🐟"), pw("cò", "🦢", "bird"), pw("bò", "🐄", "cattle"), pw("bơ", "🥑"), pw("cờ", "🚩"),
  pw("cỏ", "🌿", "leaf"), pw("cọ", "🖌️", "draw"), pw("ô", "☂️"), pw("bé", "👶", "people"), pw("dê", "🐐", "cattle"), pw("dế", "🦗"), pw("bí", "🎃"), pw("lá", "🍃", "leaf"),
  pw("lê", "🍐"), pw("hổ", "🐯"), pw("nơ", "🎀"), pw("mẹ", "👩", "people"), pw("mũ", "🧢"), pw("vé", "🎫"), pw("vẽ", "🎨", "draw"), pw("vở", "📓", "book"),
  pw("rổ", "🧺", "basket"), pw("sư tử", "🦁"), pw("sò", "🐚"), pw("xe", "🚗"), pw("gà", "🐔", "bird"), pw("phở", "🍜", "bowl"), pw("phố", "🏙️"), pw("thỏ", "🐰"),
  pw("thư", "✉️"), pw("nhà", "🏠"), pw("nho", "🍇"), pw("chó", "🐶"), pw("khỉ", "🐒"), pw("tre", "🎋", "leaf"), pw("trà", "🍵", "drink"), pw("ngô", "🌽"),
  pw("ngủ", "😴"), pw("nghe", "👂", "ear"), pw("quà", "🎁"), pw("đàn", "🎸", "music"), pw("khăn", "🧣"), pw("cân", "⚖️"), pw("nón", "👒"), pw("bốn", "4️⃣", "number"),
  pw("đèn", "💡"), pw("kèn", "🎺", "music"), pw("pin", "🔋"), pw("chín", "9️⃣", "number"), pw("cam", "🍊"), pw("tôm", "🦐"), pw("tám", "8️⃣", "number"), pw("tai", "👂", "ear"),
  pw("voi", "🐘"), pw("sao", "⭐"), pw("áo", "👕"), pw("mèo", "🐱"), pw("kẹo", "🍬"), pw("tay", "✋"), pw("máy bay", "✈️"), pw("cây", "🌳", "leaf"), pw("váy", "👗"),
  pw("rau", "🥬", "leaf"), pw("gấu", "🐻"), pw("trâu", "🐃", "cattle"), pw("cua", "🦀"), pw("rùa", "🐢"), pw("dưa", "🍉"), pw("sữa", "🥛", "drink"), pw("hát", "🎤", "music"),
  pw("bát", "🥣", "bowl"), pw("cốc", "☕", "drink"), pw("ốc", "🐌"), pw("sóc", "🐿️"), pw("ong", "🐝"), pw("bóng", "⚽"), pw("ông", "👴", "people"), pw("bánh", "🍰"),
  pw("chanh", "🍋"), pw("kính", "👓"), pw("sách", "📚", "book"), pw("lịch", "📅"), pw("bơi", "🏊"), pw("kem", "🍦"), pw("vịt", "🦆", "bird"), pw("bút", "✏️", "draw"),
];

// --- What has been met up to a day ----------------------------------------------------

export interface Known {
  graphemes: Set<string>;
  tones: Set<ToneId>;
}

export function knownAt(unit: number): Known {
  const upTo = UNITS.slice(0, unit);
  return { graphemes: new Set(upTo.flatMap((u) => u.graphemes)), tones: new Set<ToneId>(["ngang", ...upTo.flatMap((u) => u.tones)]) };
}

/** Whether every syllable of a text can be read with what is known. */
export function readable(text: string, known: Known): boolean {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => {
      const s = parseSyllable(w);
      return (!s.onset || known.graphemes.has(s.onset)) && known.graphemes.has(s.rime) && known.tones.has(s.tone);
    });
}

/** Picture words readable at a unit, newest last (in the order they become readable). */
export function picWordsAt(unit: number): PicWord[] {
  const k = knownAt(unit);
  return PIC_WORDS.filter((w) => readable(w.word, k));
}

/** Picture words that become readable on exactly this day. */
export function newPicWords(unit: number): PicWord[] {
  const before = new Set(picWordsAt(unit - 1).map((w) => w.word));
  return picWordsAt(unit).filter((w) => !before.has(w.word));
}

// --- Weeks -----------------------------------------------------------------------------

export interface Week {
  n: number;
  icon: string;
  title: string;
  /** For parents: what the child works on, in plain words. */
  goals: string[];
  /** Something to do together at home, no screen. */
  home: string;
  /** The little story of day six: a picture and a sentence a page. */
  story: { title: string; pages: { scene: string; text: string }[]; ask: string; answer: string; options: string[] };
}

const W = (n: number, icon: string, title: string, goals: string[], home: string, storyTitle: string, pages: [string, string][], ask: string, options: string[]): Week => ({
  n,
  icon,
  title,
  goals,
  home,
  // The first option is the answer; the game shuffles them.
  story: { title: storyTitle, pages: pages.map(([scene, text]) => ({ scene, text })), ask, answer: options[0], options },
});

export const WEEKS: Week[] = [
  W(1, "🌱", "Những chữ đầu tiên", ["Nhận ra chữ a, b, c, o và dấu huyền, dấu sắc", "Đếm và nhận số 1 đến 5", "Cầm ngón tay tô các nét cơ bản"],
    "Để bé lấy đúng số thìa cho cả nhà, vừa lấy vừa đếm to từ một đến năm.",
    "Bà có bò", [["👵🦢", "bà có cò"], ["🦢🐟", "cò có cá"], ["👵🐄", "bà có bò"]], "Con cò có gì nhỉ?", ["🐟", "🎈", "🚗"]),
  W(2, "🐄", "Đủ sáu thanh", ["Nhận ra ô, ơ và đủ dấu hỏi, nặng, ngã", "Ghép tiếng đầu tiên: bố, cờ, cỏ", "Đếm và nhận số đến 10"],
    "Viết tên bé thật to lên giấy, dán ở cửa phòng. Mỗi ngày cùng bé chỉ và đọc một lần.",
    "Bữa ăn", [["👩‍🏫🥑", "cô có bơ"], ["👨🐟", "bố có cá"], ["🐄🌿", "bò có cỏ"], ["👵🥑", "bà bổ bơ"]], "Con bò có gì nhỉ?", ["🌿", "🥑", "🐟"]),
  W(3, "🐐", "Bé và dê", ["Nhận ra e, ê, d, đ, i", "Đọc câu ngắn 3 đến 4 tiếng", "Biết số liền trước, liền sau"],
    "Chơi nhảy ô số trên sàn: bố mẹ nói một số, bé nhảy sang số đứng ngay sau.",
    "Bé có dê", [["👶🐐", "bé có dê"], ["🐐🛤️", "dê đi bờ đê"], ["🐐🌿", "dê có cỏ"], ["👶🤗🐐", "bé bế dê"]], "Bé bế con gì nhỉ?", ["🐐", "🐟", "🐯"]),
  W(4, "🐯", "Hổ mẹ hổ con", ["Nhận ra l, h, k, n, m", "Biết số nào lớn hơn, bé hơn", "Tô được chữ có nét khuyết, nét móc"],
    "Cho bé tự soạn ba lô: hộp bút, vở, bình nước. Bé tự kéo khoá và tự đeo.",
    "Hổ mẹ hổ con", [["🐯🏞️", "hổ mẹ ở bờ hồ"], ["🐯😋", "hổ bé no nê"], ["🐯🐾", "mẹ đi, bé đi"], ["🐯📖", "mẹ kể, bé hò"]], "Truyện này kể về con gì?", ["🐯", "🐐", "🐔"]),
  W(5, "🎨", "Bé tập vẽ", ["Nhận ra u, ư, t, v, r", "Biết tách số đến 5 thành hai phần", "Đọc to một câu ngắn"],
    "Chia 5 viên kẹo hay 5 nắp chai vào hai tay, để bé đoán tay kia còn mấy.",
    "Ra bờ hồ", [["👩👶🏞️", "mẹ và bé đi ra hồ"], ["🏞️🐟", "hồ có cá to"], ["👶🎨🐟", "bé vẽ cá"], ["👩🎨🧢", "mẹ vẽ mũ đỏ"]], "Bé vẽ con gì nhỉ?", ["🐟", "🐔", "🐄"]),
  W(6, "🏙️", "Ra phố", ["Nhận ra s, x, g, p, y và âm ph", "Biết tách gộp các số từ 6 đến 10", "Nhận ra hầu hết 29 chữ cái"],
    "Đi đường, cùng bé tìm trên biển hiệu những chữ bé đã học. Ai tìm được trước thì thắng.",
    "Ra phố", [["👨👶🚗", "bố và bé đi xe ra phố"], ["🏙️🍜", "phố có phở, có xe to"], ["👶🐔", "bé sờ gà gỗ"], ["👨👶🏠", "bố bế bé về"]], "Bố và bé đi bằng gì nhỉ?", ["🚗", "✈️", "⛵"]),
  W(7, "🐰", "Thỏ đi chợ", ["Đọc âm có hai chữ: th, nh, ch, kh, tr", "Cộng trong phạm vi 5", "Ngồi học được khoảng 15 phút"],
    "Chơi đi chợ: bé mua 2 quả cam, rồi mua thêm 1 quả. Hỏi bé có tất cả mấy quả.",
    "Thỏ đi chợ", [["🐰🛒", "thỏ nhỏ đi chợ"], ["🍇⭐", "chợ có nho, có khế"], ["🐒🍇🐰", "khỉ cho thỏ nho"], ["🐰🍇🏠", "thỏ chở nho về nhà"]], "Khỉ cho thỏ gì nhỉ?", ["🍇", "🍊", "🐟"]),
  W(8, "🌾", "Về quê", ["Đọc ng, ngh, gh, gi, qu; đủ 29 chữ cái", "Trừ trong phạm vi 5", "Đọc truyện ngắn 4 câu"],
    "Để bé tự mặc quần áo, tự xúc ăn và tự đi vệ sinh trọn một ngày, bố mẹ chỉ đứng xem.",
    "Về quê", [["👶🌞", "nghỉ hè, bé về quê"], ["🐃🐔", "quê bà có nghé, có gà"], ["👵🌽🎁", "bà cho bé ngô, cho quà"], ["👶😴", "bé ngủ ở ghế gỗ"]], "Bà cho bé ăn gì nhỉ?", ["🌽", "🍰", "🍦"]),
  W(9, "🍊", "Làm quen với vần", ["Đọc vần an, ăn, ân, on, ôn, en, in, am, ôm", "Cộng trong phạm vi 10", "Tô liền các chữ thành tiếng"],
    "Đọc cho bé nghe một truyện, thỉnh thoảng dừng lại để bé đọc một tiếng bé đã biết.",
    "Lan và bạn", [["👧🍊", "Lan có bốn quả cam"], ["👧🍊👦", "Lan cho bạn ăn cam"], ["👦👒👧", "bạn cho Lan nón đỏ"], ["👧🤗👦", "Lan ôm bạn"]], "Lan cho bạn ăn gì nhỉ?", ["🍊", "🍇", "🍬"]),
  W(10, "🍉", "Cùng nhau hái dưa", ["Đọc vần ai, oi, ao, eo, ay, ây, au, âu, ua, ưa", "Trừ trong phạm vi 10", "Kể lại một truyện ngắn vừa đọc"],
    "Tối nay hỏi bé: hôm nay chuyện gì xảy ra trước, chuyện gì xảy ra sau? Để bé kể đủ ba việc.",
    "Hái dưa", [["🐻🐱🍉", "gấu nâu và mèo đi hái dưa"], ["🍉🐻🐱", "dưa to quá, gấu kéo, mèo kéo"], ["🐘🍉", "voi chạy lại kéo"], ["🐻🐱🐘🍉", "cả ba ăn dưa no nê"]], "Ai chạy lại giúp gấu và mèo?", ["🐘", "🐟", "🐝"]),
  W(11, "📚", "Bạn đọc sách", ["Đọc vần at, ac, oc, ôc, ong, ông, anh, inh, ach, ich", "Đếm và nhận số đến 20", "Đọc xong một truyện ngắn"],
    "Mỗi tối tắt màn hình, đọc sách giấy cùng bé 10 phút. Để bé tự chọn sách và tự lật trang.",
    "Sóc và ốc", [["🐿️📚", "sóc con có sách hay"], ["🐌🐿️", "ốc bò lại hỏi bạn sóc"], ["🐿️🐌📚", "sóc và ốc đọc sách"], ["🐿️🐌😊", "cả hai đọc to, thích quá"]], "Sóc con có gì nhỉ?", ["📚", "⚽", "🚗"]),
  W(12, "🎒", "Sẵn sàng vào lớp 1", ["Đọc truyện ngắn về ngày đi học", "Ôn cộng, trừ và so sánh trong phạm vi 10", "Biết chào cô, chào bạn, tự lo đồ dùng của mình"],
    "Cùng bé đi thử đường đến trường, chỉ cho bé cổng trường, lớp học và nhà vệ sinh nếu được.",
    "Em đi học", [["👧🎒", "hôm nay em đi học"], ["👩👧👨🌉", "mẹ chải tóc, bố bế em qua cầu"], ["👩‍🏫👧", "cô giáo chào em, các bạn chào em"], ["👧✏️📚", "em ngồi học, em có bút, có sách"]], "Hôm nay em đi đâu nhỉ?", ["🏫", "🏥", "🛒"]),
];

export const WEEK_COUNT = 12;
export const DAYS_PER_WEEK = 6;
export const LESSON_COUNT = WEEK_COUNT * DAYS_PER_WEEK;

/** Lesson 1–72 → week 1–12, day 1–6, and the unit (none on day six). */
export function lessonPlace(lesson: number): { week: number; day: number; unit: Unit | null; lastUnit: number } {
  const week = Math.ceil(lesson / DAYS_PER_WEEK);
  const day = lesson - (week - 1) * DAYS_PER_WEEK;
  const lastUnit = (week - 1) * 5 + Math.min(day, 5);
  return { week, day, unit: day <= 5 ? UNITS[lastUnit - 1] : null, lastUnit };
}

export const firstLessonOf = (week: number) => (week - 1) * DAYS_PER_WEEK + 1;

/** What a lesson is about, for parents and for the map: "a", "th", "an, ăn", "Dấu hỏi", "Truyện: Về quê". */
export function lessonTopic(lesson: number): string {
  const { unit, week } = lessonPlace(lesson);
  if (!unit) return `Truyện: ${WEEKS[week - 1].story.title}`;
  if (unit.tones.length) return `Dấu ${unit.tones.map((t) => ({ sac: "sắc", huyen: "huyền", hoi: "hỏi", nga: "ngã", nang: "nặng", ngang: "" })[t]).join(", ")}`;
  if (!unit.graphemes.length) return "Đọc câu";
  return unit.graphemes.join(", ");
}
