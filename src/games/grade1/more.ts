import type { PlayLevel } from "@/game-engine/types";
import { deal, deck, type Asked } from "@/game-engine/deck";
import { pick, shuffle, type Rng } from "@/game-engine/random";
import type { PickRound } from "@/games/shared/PickGame";
import { NUMBER_VI } from "./data";

/**
 * More "ready for school" for four- and five-year-olds:
 * - Đọc chữ: see a picture, pick its written word (first reading of whole words).
 * - Thêm và bớt: little picture stories of adding and taking away within 10.
 * Always in Vietnamese, like the other first-grade games.
 */

// --- Reading whole words -----------------------------------------------------------

export interface ReadWord {
  /** The written word: "cá". */
  id: string;
  emoji: string;
  /** What the picture is called out loud: "con cá". */
  say: string;
}

const W = (id: string, emoji: string, say: string): ReadWord => ({ id, emoji, say });

export const READ_WORDS: ReadWord[] = [
  W("cá", "🐟", "con cá"),
  W("gà", "🐔", "con gà"),
  W("bò", "🐄", "con bò"),
  W("dê", "🐐", "con dê"),
  W("hổ", "🐯", "con hổ"),
  W("voi", "🐘", "con voi"),
  W("mèo", "🐱", "con mèo"),
  W("cua", "🦀", "con cua"),
  W("nho", "🍇", "chùm nho"),
  W("hoa", "🌸", "bông hoa"),
  W("xe", "🚗", "chiếc xe"),
  W("nhà", "🏠", "ngôi nhà"),
  W("bé", "👶", "em bé"),
  W("mẹ", "👩", "mẹ"),
  W("bố", "👨", "bố"),
  W("lá", "🍃", "chiếc lá"),
  W("cờ", "🚩", "lá cờ"),
  W("ô", "☂️", "cái ô"),
];

/** Words that look alike on the page: offered together at five. */
const LOOKS_LIKE: string[][] = [["cá", "cà", "ca"], ["bò", "bố", "bé"], ["lá", "là"], ["mẹ", "mè", "mèo"], ["gà", "ga"], ["nho", "nhà"], ["hoa", "hổ"], ["cờ", "cua"]];

export interface ReadRound extends PickRound {
  word: string;
}

export function readRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): ReadRound[] {
  const options = level <= 4 ? 3 : 4;
  return deal(READ_WORDS, level <= 4 ? 6 : 8, (w) => w.id, asked, rng).map((w) => {
    const twins = level >= 5 ? (LOOKS_LIKE.find((g) => g.includes(w.id)) ?? []).filter((x) => x !== w.id) : [];
    const rest = shuffle(READ_WORDS.filter((x) => x.id !== w.id && !twins.includes(x.id)), rng).map((x) => x.id);
    return { word: w.id, answer: w.id, options: shuffle([w.id, ...[...twins, ...rest].slice(0, options - 1)], rng) };
  });
}

export const readWord = (id: string) => READ_WORDS.find((w) => w.id === id);

export const READ_TEXT = {
  find: "Đây là gì nhỉ? Bé tìm chữ viết đúng tên nhé!",
  right: (w: ReadWord) => (w.say === w.id ? `Đúng rồi! Chữ ${w.id}!` : `Đúng rồi! Chữ ${w.id}, ${w.say}!`),
  /** Picked a word that is not in the picture list (a look-alike): read it out. */
  wrong: (id: string) => `Chữ này đọc là ${id}. Bé nhìn kỹ lại nhé!`,
};

/** Every look-alike that may be offered, for the voice. */
const allReadOptions = () => [...new Set([...READ_WORDS.map((w) => w.id), ...LOOKS_LIKE.flat()])];

// --- Adding and taking away -------------------------------------------------------------

export interface SumRound extends PickRound {
  a: number;
  b: number;
  op: "+" | "-";
}

/** What a sum is remembered by: "2+3". */
export const sumKey = (r: Pick<SumRound, "a" | "op" | "b">) => `${r.a}${r.op}${r.b}`;

/** Within 5 at four, within 10 at five; taking away from five years old. */
export function sumRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): SumRound[] {
  const max = level <= 4 ? 5 : 10;
  const ops: ("+" | "-")[] = level <= 4 ? ["+"] : ["+", "-"];
  const rounds = level <= 4 ? 5 : 7;
  const sums = { "+": [] as { a: number; op: "+" | "-"; b: number }[], "-": [] as { a: number; op: "+" | "-"; b: number }[] };
  for (let a = 1; a <= max; a++)
    for (let b = 1; b <= max; b++) {
      if (a + b <= max) sums["+"].push({ a, op: "+", b });
      if (b < a) sums["-"].push({ a, op: "-", b });
    }
  const decks = { "+": deck(sums["+"], rounds, sumKey, asked, rng), "-": deck(sums["-"], rounds, sumKey, asked, rng) };
  return Array.from({ length: rounds }, () => {
    const { a, b, op } = decks[pick(ops, rng)].draw();
    const n = op === "+" ? a + b : a - b;
    const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter((x) => x >= 0 && x <= max), rng).slice(0, level <= 4 ? 2 : 3);
    return { a, b, op, answer: String(n), options: [n, ...near].sort((x, y) => x - y).map(String) };
  });
}

export const SUM_TEXT = {
  ask: (a: number, b: number, op: "+" | "-") =>
    op === "+"
      ? `Có ${NUMBER_VI[a]} quả táo, thêm ${NUMBER_VI[b]} quả nữa. Có tất cả mấy quả táo?`
      : `Có ${NUMBER_VI[a]} quả táo, Gấu ăn mất ${NUMBER_VI[b]} quả. Còn lại mấy quả táo?`,
  right: (n: number) => `Đúng rồi! ${n === 0 ? "Không còn quả nào" : `${NUMBER_VI[n][0].toUpperCase()}${NUMBER_VI[n].slice(1)} quả táo`}!`,
  wrong: "Chưa đúng. Bé đếm lại từng quả nhé!",
};

/** Every Vietnamese line of these two games, for the voice scripts. */
export function moreGrade1Lines(): string[] {
  const out = [READ_TEXT.find, SUM_TEXT.wrong];
  for (const w of READ_WORDS) out.push(READ_TEXT.right(w));
  for (const id of allReadOptions()) out.push(READ_TEXT.wrong(id));
  for (let a = 1; a <= 10; a++)
    for (let b = 1; b <= 10; b++) {
      if (a + b <= 10) out.push(SUM_TEXT.ask(a, b, "+"));
      if (b < a) out.push(SUM_TEXT.ask(a, b, "-"));
    }
  for (let n = 0; n <= 10; n++) out.push(SUM_TEXT.right(n));
  return out;
}
