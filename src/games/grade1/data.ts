import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import type { PickRound } from "@/games/shared/PickGame";

/**
 * "Sẵn sàng vào lớp 1": Vietnamese letters, tone marks with spelling
 * ("bờ a ba, huyền bà"), and numbers to 20. Always in Vietnamese: these are
 * the first-grade basics, whatever language the app is set to.
 */

// --- Letters -------------------------------------------------------------------

export interface VnLetter {
  /** The letter, lower case: "b", "ă", "đ". */
  id: string;
  /** How it is read in first grade: "bờ", "á", "ích xì". */
  name: string;
  /** A word with the letter, and its picture. */
  word: string;
  emoji: string;
}

const L = (id: string, name: string, word: string, emoji: string): VnLetter => ({ id, name, word, emoji });

export const VN_LETTERS: VnLetter[] = [
  L("a", "a", "áo", "👕"),
  L("ă", "á", "ăn", "🍚"),
  L("â", "ớ", "âm nhạc", "🎵"),
  L("b", "bờ", "con bò", "🐄"),
  L("c", "cờ", "con cá", "🐟"),
  L("d", "dờ", "con dê", "🐐"),
  L("đ", "đờ", "cái đèn", "💡"),
  L("e", "e", "em bé", "👶"),
  L("ê", "ê", "con ếch", "🐸"),
  L("g", "gờ", "con gà", "🐔"),
  L("h", "hờ", "bông hoa", "🌸"),
  L("i", "i", "con khỉ", "🐒"),
  L("k", "ca", "cái kéo", "✂️"),
  L("l", "lờ", "chiếc lá", "🍃"),
  L("m", "mờ", "con mèo", "🐱"),
  L("n", "nờ", "cái nón", "👒"),
  L("o", "o", "con ong", "🐝"),
  L("ô", "ô", "ô tô", "🚗"),
  L("ơ", "ơ", "lá cờ", "🚩"),
  L("p", "pờ", "cục pin", "🔋"),
  L("q", "quờ", "quả táo", "🍎"),
  L("r", "rờ", "con rùa", "🐢"),
  L("s", "sờ", "ngôi sao", "⭐"),
  L("t", "tờ", "tàu thuỷ", "🚢"),
  L("u", "u", "con cua", "🦀"),
  L("ư", "ư", "quả dừa", "🥥"),
  L("v", "vờ", "con voi", "🐘"),
  L("x", "ích xì", "xe đạp", "🚲"),
  L("y", "i dài", "yêu thương", "❤️"),
];

export const vnLetter = (id: string) => VN_LETTERS.find((l) => l.id === id) ?? VN_LETTERS[0];

/** Letters that look alike, offered together from five years old. */
const LOOKALIKE = [["a", "ă", "â"], ["o", "ô", "ơ"], ["u", "ư"], ["e", "ê"], ["d", "đ"], ["b", "d"], ["p", "q"], ["m", "n"]];

export function letterRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): PickRound[] {
  const options = level <= 2 ? 2 : level === 3 ? 3 : level === 4 ? 4 : 6;
  const rounds = level <= 3 ? 6 : 8;
  return deal(VN_LETTERS, rounds, (l) => l.id, asked, rng).map((l) => {
    const twins = level >= 5 ? (LOOKALIKE.find((g) => g.includes(l.id)) ?? []).filter((x) => x !== l.id) : [];
    const rest = shuffle(VN_LETTERS.filter((x) => x.id !== l.id && !twins.includes(x.id)), rng).map((x) => x.id);
    return { answer: l.id, options: shuffle([l.id, ...[...twins, ...rest].slice(0, options - 1)], rng) };
  });
}

export const LETTER_TEXT = {
  find: (l: VnLetter) => `Bé tìm chữ ${l.name} nhé!`,
  right: (l: VnLetter) => `Đúng rồi! Chữ ${l.name}, ${l.word}!`,
  wrong: (l: VnLetter) => `Đây là chữ ${l.name}. Thử lại nhé!`,
};

// --- Tones -------------------------------------------------------------------------

export interface Tone {
  id: "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang";
  /** "huyền": said in the spelling, "bờ a ba, huyền bà". Empty for no mark. */
  name: string;
}

export const TONES: Tone[] = [
  { id: "ngang", name: "" },
  { id: "sac", name: "sắc" },
  { id: "huyen", name: "huyền" },
  { id: "hoi", name: "hỏi" },
  { id: "nga", name: "ngã" },
  { id: "nang", name: "nặng" },
];

/** A consonant and a vowel, and the syllable with each tone. */
export interface Base {
  id: string;
  onset: string;
  vowel: string;
  forms: Record<Tone["id"], string>;
}

const B = (onset: string, vowel: string, forms: string[]): Base => ({
  id: forms[0],
  onset,
  vowel,
  forms: { ngang: forms[0], sac: forms[1], huyen: forms[2], hoi: forms[3], nga: forms[4], nang: forms[5] },
});

export const BASES: Base[] = [
  B("bờ", "a", ["ba", "bá", "bà", "bả", "bã", "bạ"]),
  B("mờ", "a", ["ma", "má", "mà", "mả", "mã", "mạ"]),
  B("cờ", "o", ["co", "có", "cò", "cỏ", "cõ", "cọ"]),
  B("lờ", "e", ["le", "lé", "lè", "lẻ", "lẽ", "lẹ"]),
  B("bờ", "e", ["be", "bé", "bè", "bẻ", "bẽ", "bẹ"]),
  B("nờ", "o", ["no", "nó", "nò", "nỏ", "nõ", "nọ"]),
];

export interface ToneRound extends PickRound {
  base: string;
  tone: Tone["id"];
}

/** Which tones a level uses: no mark, sắc and huyền first, all six from five years old. */
export function tonesFor(level: PlayLevel): Tone[] {
  if (level <= 3) return TONES.filter((t) => ["ngang", "sac", "huyen"].includes(t.id));
  if (level === 4) return TONES.filter((t) => t.id !== "nga");
  return TONES;
}

export function toneRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): ToneRound[] {
  const tones = tonesFor(level);
  const options = Math.min(tones.length, level <= 3 ? 3 : 4);
  const syllables = BASES.flatMap((base) => tones.map((tone) => ({ base, tone })));
  return deal(syllables, level <= 3 ? 6 : 8, (s) => s.base.forms[s.tone.id], asked, rng).map(({ base, tone }) => {
    const others = shuffle(tones.filter((t) => t.id !== tone.id), rng).slice(0, options - 1);
    return { base: base.id, tone: tone.id, answer: base.forms[tone.id], options: shuffle([tone, ...others], rng).map((t) => base.forms[t.id]) };
  });
}

export const baseOf = (id: string) => BASES.find((b) => b.id === id) ?? BASES[0];
export const toneOf = (id: string) => TONES.find((t) => t.id === id) ?? TONES[0];

/** "bờ a ba, huyền bà" (no mark: "bờ a ba"). */
export const spell = (b: Base, t: Tone) => (t.id === "ngang" ? `${b.onset} ${b.vowel} ${b.forms.ngang}` : `${b.onset} ${b.vowel} ${b.forms.ngang}, ${t.name} ${b.forms[t.id]}`);

export const TONE_TEXT = {
  find: (syllable: string) => `Bé tìm tiếng: ${syllable}!`,
  right: (b: Base, t: Tone) => `Đúng rồi! ${spell(b, t)}!`,
  wrong: (syllable: string) => `Đây là tiếng ${syllable}. Thử lại nhé!`,
};

// --- Numbers to 20 --------------------------------------------------------------

export const NUMBER_VI = [
  "không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười",
  "mười một", "mười hai", "mười ba", "mười bốn", "mười lăm", "mười sáu", "mười bảy", "mười tám", "mười chín", "hai mươi",
];

export interface CountRound20 extends PickRound {
  n: number;
}

export function count20Rounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): CountRound20[] {
  const [lo, hi] = level <= 3 ? [5, 12] : level === 4 ? [8, 16] : [11, 20];
  const options = level <= 3 ? 3 : 4;
  const numbers = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return deal(numbers, level <= 3 ? 5 : 7, String, asked, rng).map((n) => {
    const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter((x) => x >= 1 && x <= 20), rng).slice(0, options - 1);
    return { n, answer: String(n), options: [n, ...near].sort((a, b) => a - b).map(String) };
  });
}

export const COUNT20_TEXT = {
  find: "Có bao nhiêu chấm tròn? Mỗi hàng là mười chấm, bé đếm tiếp nhé!",
  right: (n: number) => (n > 10 ? `Đúng rồi! Mười, và ${NUMBER_VI[n - 10]} nữa, là ${NUMBER_VI[n]}!` : `Đúng rồi! Có ${NUMBER_VI[n]} chấm!`),
  wrong: "Chưa đúng. Mình đếm lại nhé!",
};

/** Every Vietnamese line of these games, for the voice scripts. */
export function grade1Lines(): string[] {
  const out = [COUNT20_TEXT.find, COUNT20_TEXT.wrong];
  for (const l of VN_LETTERS) out.push(LETTER_TEXT.find(l), LETTER_TEXT.right(l), LETTER_TEXT.wrong(l));
  for (const b of BASES)
    for (const t of TONES) {
      const s = b.forms[t.id];
      out.push(TONE_TEXT.find(s), TONE_TEXT.right(b, t), TONE_TEXT.wrong(s));
    }
  for (let n = 1; n <= 20; n++) out.push(COUNT20_TEXT.right(n), NUMBER_VI[n]);
  return out;
}
