import { LETTER_TEXT, NUMBER_VI, VN_LETTERS } from "@/games/grade1/data";
import { SUM_TEXT } from "@/games/grade1/more";
import { LESSON_COUNT, UNITS, WEEKS, lessonPlace, newPicWords, type Unit } from "./plan";
import { TONE_NAME, parseSyllable, soundName, spellOut, type ToneId } from "./syllable";

/**
 * Every line the twelve-week path says (always Vietnamese), and `pathLines()`
 * listing them all for the voice scripts. Cards only use the functions here.
 */
const CLUSTERS = new Set(["ph", "th", "nh", "ch", "kh", "tr", "ng", "ngh", "gh", "gi", "qu"]);
export const isLetter = (g: string) => VN_LETTERS.some((l) => l.id === g);

/** "chữ bờ", "âm thờ", "vần an". */
export function graphemeName(g: string): string {
  return `${isLetter(g) ? "chữ" : CLUSTERS.has(g) ? "âm" : "vần"} ${soundName(g)}`;
}

/** The word that goes with a new sound: what it is called, and its picture. */
export const KEYWORD: Record<string, { say: string; written: string; emoji: string }> = {
  ph: { say: "tô phở", written: "phở", emoji: "🍜" },
  th: { say: "con thỏ", written: "thỏ", emoji: "🐰" },
  nh: { say: "ngôi nhà", written: "nhà", emoji: "🏠" },
  ch: { say: "con chó", written: "chó", emoji: "🐶" },
  kh: { say: "con khỉ", written: "khỉ", emoji: "🐒" },
  tr: { say: "quả trứng", written: "trứng", emoji: "🥚" },
  ng: { say: "bắp ngô", written: "ngô", emoji: "🌽" },
  gh: { say: "cái ghế", written: "ghế", emoji: "🪑" },
  ngh: { say: "tai nghe", written: "nghe", emoji: "🎧" },
  gi: { say: "cái giỏ", written: "giỏ", emoji: "🧺" },
  qu: { say: "hộp quà", written: "quà", emoji: "🎁" },
  an: { say: "cây đàn", written: "đàn", emoji: "🎸" },
  ăn: { say: "cái khăn", written: "khăn", emoji: "🧣" },
  ân: { say: "cái cân", written: "cân", emoji: "⚖️" },
  on: { say: "cái nón", written: "nón", emoji: "👒" },
  ôn: { say: "số bốn", written: "bốn", emoji: "4️⃣" },
  en: { say: "cái đèn", written: "đèn", emoji: "💡" },
  in: { say: "cục pin", written: "pin", emoji: "🔋" },
  am: { say: "quả cam", written: "cam", emoji: "🍊" },
  ôm: { say: "con tôm", written: "tôm", emoji: "🦐" },
  ai: { say: "cái tai", written: "tai", emoji: "👂" },
  oi: { say: "con voi", written: "voi", emoji: "🐘" },
  ao: { say: "ngôi sao", written: "sao", emoji: "⭐" },
  eo: { say: "con mèo", written: "mèo", emoji: "🐱" },
  ay: { say: "bàn tay", written: "tay", emoji: "✋" },
  ây: { say: "cái cây", written: "cây", emoji: "🌳" },
  au: { say: "mớ rau", written: "rau", emoji: "🥬" },
  âu: { say: "con gấu", written: "gấu", emoji: "🐻" },
  ua: { say: "con cua", written: "cua", emoji: "🦀" },
  ưa: { say: "quả dưa", written: "dưa", emoji: "🍉" },
  at: { say: "cái bát", written: "bát", emoji: "🥣" },
  ac: { say: "bản nhạc", written: "nhạc", emoji: "🎵" },
  oc: { say: "con sóc", written: "sóc", emoji: "🐿️" },
  ôc: { say: "cái cốc", written: "cốc", emoji: "☕" },
  ong: { say: "con ong", written: "ong", emoji: "🐝" },
  ông: { say: "bông hoa", written: "bông", emoji: "🌸" },
  anh: { say: "quả chanh", written: "chanh", emoji: "🍋" },
  inh: { say: "cái kính", written: "kính", emoji: "👓" },
  ach: { say: "quyển sách", written: "sách", emoji: "📚" },
  ich: { say: "tờ lịch", written: "lịch", emoji: "📅" },
  ang: { say: "ngôi làng", written: "làng", emoji: "🏘️" },
  ôi: { say: "đôi tất", written: "đôi", emoji: "🧦" },
  ơi: { say: "bơi lội", written: "bơi", emoji: "🏊" },
  em: { say: "que kem", written: "kem", emoji: "🍦" },
  êm: { say: "ban đêm", written: "đêm", emoji: "🌙" },
  it: { say: "con vịt", written: "vịt", emoji: "🦆" },
  ut: { say: "cây bút", written: "bút", emoji: "✏️" },
};

/** What to show of a letter's word where its last syllable will not do ("quả táo" for q, "ô tô" for ô). */
const LETTER_WRITTEN: Record<string, string> = { â: "âm", ô: "ô tô", q: "quả", t: "tàu", x: "xe", y: "yêu" };

export function keyword(g: string): { say: string; written: string; emoji: string } {
  const k = KEYWORD[g];
  if (k) return k;
  const l = VN_LETTERS.find((x) => x.id === g)!;
  return { say: l.word, written: LETTER_WRITTEN[g] ?? l.word.split(" ").at(-1)!, emoji: l.emoji };
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const num = (n: number) => NUMBER_VI[n];

/** A syllable for each tone mark, to teach and to ask. */
export const TONE_WORD: Record<ToneId, string> = { ngang: "ba", huyen: "bà", sac: "bá", hoi: "cỏ", nang: "cọ", nga: "cỗ" };
export const STROKES: Record<string, string> = {
  "~ngang": "nét ngang", "~so": "nét sổ thẳng", "~xien-trai": "nét xiên trái", "~xien-phai": "nét xiên phải", "~cong": "nét cong hở",
  "~cong-kin": "nét cong kín", "~moc-xuoi": "nét móc xuôi", "~moc-nguoc": "nét móc ngược", "~moc-hai-dau": "nét móc hai đầu",
  "~khuyet-tren": "nét khuyết trên", "~khuyet-duoi": "nét khuyết dưới",
};

export const T = {
  // Each step's opening line.
  reviewIntro: "Mình ôn lại bài cũ một chút nhé!",
  soundIntro: "Hôm nay mình học bài mới nhé!",
  buildIntro: "Mình ghép tiếng nhé! Bé nghe rồi chạm vào từng mảnh.",
  writeIntro: "Mình tập viết nhé! Bé tô theo nét chấm, bắt đầu từ chấm xanh.",
  mathIntro: "Mình làm toán vui nhé!",
  storyIntro: "Mình cùng đọc truyện nhé! Bé đọc trước, rồi chạm vào cái loa để nghe lại.",
  checkIntro: "Hết tuần rồi! Bé thử xem mình nhớ được gì nhé!",
  testIntro: "Gấu Nhỏ muốn biết bé đã biết những gì. Câu nào chưa biết, bé cứ đoán nhé!",
  // After a miss in the check or the test the right answer lights up, and is always named.
  notThis: "Không phải đâu!",
  hereSound: (g: string) => `${cap(graphemeName(g))} ở đây này!`,
  hereWord: (word: string) => `Tiếng ${word} ở đây này!`,
  herePicture: (word: string) => `Chữ này là ${word}! Hình ở đây này!`,
  hereNumber: (n: number) => `Đáp án là số ${num(n)}!`,
  hereSign: { ">": "Đáp án là dấu lớn!", "<": "Đáp án là dấu bé!", "=": "Đáp án là dấu bằng!" } as Record<string, string>,

  /** x has a name and a sound: the child hears both. */
  teach: (g: string) => `Đây là ${graphemeName(g)}${g === "x" ? ", đọc là xờ" : ""}. ${cap(keyword(g).say)}!`,
  teachTone: (t: ToneId) => `Đây là dấu ${TONE_NAME[t]}. Tiếng ${TONE_WORD[t]} có dấu ${TONE_NAME[t]}!`,
  find: (g: string) => (isLetter(g) ? LETTER_TEXT.find(VN_LETTERS.find((l) => l.id === g)!) : `Bé tìm ${graphemeName(g)} nhé!`),
  found: (g: string) => (isLetter(g) ? LETTER_TEXT.right(VN_LETTERS.find((l) => l.id === g)!) : `Đúng rồi! ${cap(graphemeName(g))}, ${keyword(g).say}!`),
  findTone: (t: ToneId) => `Bé tìm dấu ${TONE_NAME[t]} nhé!`,
  foundTone: (t: ToneId) => `Đúng rồi! Dấu ${TONE_NAME[t]}!`,
  again: "Chưa đúng. Bé nghe lại nhé!",
  look: "Chưa đúng. Bé nhìn kỹ lại nhé!",
  /** Said twice: one short syllable at the end of a line is easy to miss. */
  hear: (word: string) => `Bé nghe nhé: ${word}. ${cap(word)}!`,
  fill: "Còn thiếu gì nhỉ?",
  spelled: (word: string) => `Đúng rồi! ${cap(spellOut(word))}!`,
  readPick: "Bé đọc chữ này, rồi tìm hình đúng nhé!",
  readRight: (word: string) => `Đúng rồi! Đây là chữ ${word}!`,
  // Showing how a syllable is put together, before the child does it.
  demo: "Bé xem Gấu ghép trước nhé!",
  blend: (word: string) => `${cap(spellOut(word))}!`,
  addTone: (t: ToneId) => `Giờ bé thêm dấu ${TONE_NAME[t]} nhé!`,
  sayIntro: "Bé đọc to câu này nhé! Đọc xong thì chạm vào cái loa để nghe Gấu đọc.",
  text: (s: string) => `${cap(s)}.`,
  ask: (s: string) => s,
  yes: "Đúng rồi!",
  stroke: (id: string) => `${cap(STROKES[id])}.`,
  wrote: "Bé viết đẹp lắm!",

  count: "Có mấy chấm tròn? Bé đếm nhé!",
  counted: (n: number) => `Đúng rồi! Có ${num(n)} chấm tròn!`,
  findNumber: (n: number) => `Bé tìm số ${num(n)} nhé!`,
  number: (n: number) => `Đúng rồi! Số ${num(n)}!`,
  next: (n: number) => `Số nào đứng ngay sau số ${num(n)}?`,
  prev: (n: number) => `Số nào đứng ngay trước số ${num(n)}?`,
  more: "Số nào lớn hơn?",
  less: "Số nào bé hơn?",
  sign: "Bé chọn dấu đúng nhé! Lớn hơn, bé hơn, hay bằng nhau?",
  signRight: { ">": "Đúng rồi! Dấu lớn!", "<": "Đúng rồi! Dấu bé!", "=": "Đúng rồi! Hai bên bằng nhau!" } as Record<string, string>,
  split: (n: number, a: number) => `${cap(num(n))} gồm ${num(a)} và mấy?`,
  splitRight: (n: number, a: number) => `Đúng rồi! ${cap(num(n))} gồm ${num(a)} và ${num(n - a)}!`,
  add: (a: number, b: number) => `${cap(num(a))} cộng ${num(b)} bằng mấy?`,
  sub: (a: number, b: number) => `${cap(num(a))} trừ ${num(b)} bằng mấy?`,
  equals: (n: number) => `Đúng rồi! Bằng ${num(n)}!`,
  mathAgain: "Chưa đúng. Mình đếm lại từng chấm nhé!",

  // Around the lesson.
  /** Said when a lesson opens: which week and day it is, and what is new. */
  opening: (lesson: number) => {
    const { week, day, unit } = lessonPlace(lesson);
    const names = unit ? [...unit.graphemes.map(graphemeName), ...unit.tones.map((t) => `dấu ${TONE_NAME[t]}`)] : [];
    const what = !unit ? `đọc truyện ${WEEKS[week - 1].story.title}` : names.length ? `học ${names.join(" và ")}` : "ôn lại bài cũ";
    return `Tuần ${num(week)}, ngày ${num(day)}. Hôm nay mình ${what} nhé!`;
  },
  start: "Mình bắt đầu bài học hôm nay nhé!",
  nextStep: "Giỏi lắm! Mình sang phần tiếp theo nhé!",
  breakStep: "Giỏi lắm! Giờ mình giải lao một chút nhé!",
  lastStep: "Còn một phần cuối cùng thôi!",
  done: "Xong bài hôm nay rồi! Bé chăm học quá!",
  tomorrow: "Mai mình học bài mới nhé!",
  weekDone: "Bé học xong một tuần rồi! Gấu Nhỏ tặng bé một ngôi sao!",
  allDone: "Bé đã học xong cả mười hai tuần! Bé sẵn sàng vào lớp một rồi! Gấu Nhỏ tự hào về bé lắm!",
  map: "Đây là đường đến lớp một của bé. Chạm vào ngôi sao sáng để học nhé!",
  wait: "Bài này mai mới mở. Hôm nay bé học xong rồi, mình đi chơi nhé!",
} as const;

/** Every new sound, taught once each. */
const allGraphemes = () => UNITS.flatMap((u) => u.graphemes);
/** Words that a card may ask to hear, build or read. */
export const unitWords = (u: Unit): string[] => [...new Set([...u.build, ...newPicWords(u.n).map((w) => w.word)])];

/** Up to here Gấu puts one syllable together first, and says which tone mark to add. */
export const DEMO_UNITS = 20;
/** The syllable shown: one with a tone mark if the day has one. */
export const demoWord = (u: Unit): string => u.build.find((w) => parseSyllable(w).tone !== "ngang") ?? u.build[0];

export function pathLines(): string[] {
  const out: string[] = Object.values(T).flatMap((v) => (typeof v === "string" ? [v] : []));
  out.push(...Object.values(T.signRight), ...Object.values(T.hereSign));
  for (const g of allGraphemes()) out.push(T.teach(g), T.find(g), T.found(g), T.hereSound(g));
  for (const t of ["sac", "huyen", "hoi", "nga", "nang"] as ToneId[]) out.push(T.teachTone(t), T.findTone(t), T.foundTone(t), T.addTone(t), T.blend(TONE_WORD[t]));
  for (const u of UNITS) {
    for (const w of u.build) out.push(T.hear(w), T.spelled(w), T.hereWord(w));
    for (const w of newPicWords(u.n)) out.push(T.readRight(w.word), T.herePicture(w.word));
    if (u.sentence) out.push(T.text(u.sentence));
  }
  for (const u of UNITS.slice(0, DEMO_UNITS)) if (u.build.length) out.push(T.blend(demoWord(u)));
  for (let l = 1; l <= LESSON_COUNT; l++) out.push(T.opening(l));
  for (const w of WEEKS) {
    out.push(T.text(w.story.title), T.ask(w.story.ask));
    for (const p of w.story.pages) out.push(T.text(p.text));
  }
  for (const id of Object.keys(STROKES)) out.push(T.stroke(id));
  for (let n = 0; n <= 20; n++) out.push(T.findNumber(n), T.number(n), T.equals(n), T.hereNumber(n));
  for (let n = 1; n <= 20; n++) out.push(T.counted(n));
  for (let n = 1; n < 20; n++) out.push(T.next(n));
  for (let n = 2; n <= 20; n++) out.push(T.prev(n));
  for (let n = 2; n <= 10; n++) for (let a = 1; a < n; a++) out.push(T.split(n, a), T.splitRight(n, a), T.sub(n, a), T.add(a, n - a), SUM_TEXT.ask(a, n - a, "+"), SUM_TEXT.ask(n, a, "-"));
  return [...new Set(out)];
}
