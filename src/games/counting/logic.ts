import type { PlayLevel } from "@/game-engine/types";
import { deck, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { PLACE_PICTURES, type PlacePicture } from "@/games/shared/placePictures";

export const NUMBER_WORDS_EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

export const NUMBER_WORDS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];

export const ITEMS = [
  { emoji: "🍎", name: "quả táo", en: "apple", enPlural: "apples" },
  { emoji: "🐟", name: "con cá", en: "fish", enPlural: "fish" },
  { emoji: "⭐", name: "ngôi sao", en: "star", enPlural: "stars" },
  { emoji: "🎈", name: "quả bóng bay", en: "balloon", enPlural: "balloons" },
  { emoji: "🐥", name: "chú gà con", en: "chick", enPlural: "chicks" },
  { emoji: "🌸", name: "bông hoa", en: "flower", enPlural: "flowers" },
  { emoji: "🚗", name: "chiếc ô tô", en: "car", enPlural: "cars" },
  { emoji: "🦋", name: "con bướm", en: "butterfly", enPlural: "butterflies" },
  { emoji: "🍌", name: "quả chuối", en: "banana", enPlural: "bananas" },
  { emoji: "🐞", name: "con bọ rùa", en: "ladybug", enPlural: "ladybugs" },
];

/**
 * Everything the game can count: the classic items, then pictures of words
 * from the places on the map. Place pictures are only used for plain counting
 * (no addition), and only once the child has met the word.
 */
export type CountItem = (typeof ITEMS)[number] & { word?: string };
export const COUNT_ITEMS: CountItem[] = [...ITEMS, ...PLACE_PICTURES];

/** Indices in COUNT_ITEMS of the given place pictures. */
export function countIndices(pics: PlacePicture[]): number[] {
  return pics.map((p) => COUNT_ITEMS.indexOf(p)).filter((i) => i >= ITEMS.length);
}

export interface CountConfig {
  min: number;
  max: number;
  options: number;
  rounds: number;
  /** Probability of an addition round (a + b). */
  addition: number;
}

export function countConfig(age: PlayLevel): CountConfig {
  switch (age) {
    case 2:
      return { min: 1, max: 3, options: 2, rounds: 5, addition: 0 };
    case 3:
      return { min: 1, max: 5, options: 3, rounds: 6, addition: 0 };
    case 4:
      return { min: 3, max: 10, options: 3, rounds: 6, addition: 0 };
    case 5:
      return { min: 3, max: 10, options: 4, rounds: 8, addition: 0.5 };
    default:
      return { min: 5, max: 10, options: 4, rounds: 10, addition: 0.8 };
  }
}

export interface CountRound {
  item: number; // index into COUNT_ITEMS
  /** Group sizes: one group for counting, two for addition. */
  groups: number[];
  answer: number;
  options: number[];
}

export function makeOptions(answer: number, count: number, min: number, max: number, rng: Rng = Math.random): number[] {
  const lo = Math.max(1, min);
  const pool: number[] = [];
  for (let v = lo; v <= Math.max(max, answer); v++) if (v !== answer) pool.push(v);
  // Prefer near neighbours so the choice is meaningful but not tricky.
  pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer) || rng() - 0.5);
  const distractors = pool.slice(0, Math.max(0, count - 1));
  return shuffle([answer, ...distractors], rng).sort((a, b) => a - b);
}

const itemKey = (item: number) => `item:${COUNT_ITEMS[item].emoji}`;
const groupsKey = (groups: number[]) => groups.join("+");
const countKey = (groups: number[], item: number) => `${groupsKey(groups)} ${itemKey(item)}`;
/** What a round is remembered by: this many of these, then how many (or the sum) and what is counted. */
export const countKeys = (r: CountRound) => [countKey(r.groups, r.item), groupsKey(r.groups), itemKey(r.item)];

/**
 * `met`: indices of place pictures the child has met (see countIndices); about
 * half of the plain counting rounds count those, so a word from the
 * supermarket or the park comes back here.
 */
export function buildCountRounds(cfg: CountConfig, rng: Rng = Math.random, met: number[] = [], asked: Asked = []): CountRound[] {
  const rounds: CountRound[] = [];
  const items = deck(ITEMS.map((_, i) => i), cfg.rounds, itemKey, asked, rng);
  const metItems = met.length ? deck(met, Math.ceil(cfg.rounds / 2), itemKey, asked, rng) : null;
  const amounts = deck(Array.from({ length: cfg.max - cfg.min + 1 }, (_, i) => [cfg.min + i]), cfg.rounds, groupsKey, asked, rng);
  const pairs: number[][] = [];
  for (let a = 1; a <= Math.min(5, cfg.max - 1); a++) for (let b = 1; b <= Math.min(5, cfg.max - a); b++) pairs.push([a, b]);
  const sums = deck(pairs, cfg.rounds, groupsKey, asked, rng);
  const lately = new Set(asked.slice(-3 * 3 * cfg.rounds));
  let lastAnswer = -1;
  for (let i = 0; i < cfg.rounds; i++) {
    const add = rng() < cfg.addition;
    const groups = add ? sums.draw() : amounts.draw(([n]) => n !== lastAnswer);
    // Small numbers come back in every play, but with other things to count.
    const item = (!add && metItems && rng() < 0.5 ? metItems : items).draw((x) => !lately.has(countKey(groups, x)));
    const answer = groups.reduce((s, x) => s + x, 0);
    lastAnswer = answer;
    rounds.push({ item, groups, answer, options: makeOptions(answer, cfg.options, cfg.min, cfg.max, rng) });
  }
  return rounds;
}

export function countStars(mistakes: number, rounds: number) {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
