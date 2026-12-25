import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";

/** Picture sets a pattern is drawn from (emoji from Unicode 6–9, so old tablets show them). */
export const PATTERN_SETS: readonly (readonly string[])[] = [
  ["🍎", "🍌", "🍇", "🍊"],
  ["🐶", "🐱", "🐰", "🐸"],
  ["⭐", "🌙", "☀️", "☁️"],
  ["🚗", "🚌", "🚲", "🚀"],
  ["🌸", "🍄", "🌳", "🌵"],
  ["🎈", "🎁", "⚽", "🧸"],
];

/** A repeating unit, as indexes into the chosen pictures: "AB" = [0, 1]. */
export const UNITS = {
  AB: [0, 1],
  AAB: [0, 0, 1],
  ABB: [0, 1, 1],
  ABC: [0, 1, 2],
  AABB: [0, 0, 1, 1],
  ABCD: [0, 1, 2, 3],
  AABC: [0, 0, 1, 2],
  ABBC: [0, 1, 1, 2],
} as const;
export type UnitName = keyof typeof UNITS;

export interface PatternConfig {
  units: UnitName[];
  /** How many times the unit is shown before the gap (at least two, so the rule can be seen). */
  repeats: number;
  options: number;
  rounds: number;
}

export function patternConfig(age: PlayLevel): PatternConfig {
  switch (age) {
    case 2:
      return { units: ["AB"], repeats: 2, options: 2, rounds: 5 };
    case 3:
      return { units: ["AB", "AAB", "ABB"], repeats: 2, options: 2, rounds: 6 };
    case 4:
      return { units: ["AB", "AAB", "ABB", "ABC"], repeats: 2, options: 3, rounds: 6 };
    case 5:
      return { units: ["ABC", "AABB", "AAB", "ABB", "ABCD"], repeats: 2, options: 3, rounds: 8 };
    default:
      return { units: ["ABCD", "AABB", "AABC", "ABBC"], repeats: 2, options: 4, rounds: 8 };
  }
}

export interface PatternRound {
  /** Pictures shown before the gap. */
  shown: string[];
  answer: string;
  options: string[];
}

const setKey = (set: readonly string[]) => `set:${set[0]}`;
const rowKey = (shown: string[]) => shown.join("");
/** What a round is remembered by: the pictures it is made of, then the very row. */
export const patternKeys = (r: PatternRound) => [setKey(PATTERN_SETS.find((s) => s.includes(r.answer))!), rowKey(r.shown)];

export function buildPatternRounds(cfg: PatternConfig, rng: Rng = Math.random, asked: Asked = []): PatternRound[] {
  const make = (set: readonly string[], i: number): PatternRound => {
    const unit = UNITS[cfg.units[i % cfg.units.length]];
    const kinds = Math.max(...unit) + 1;
    const pics = sample(set, Math.max(kinds, Math.min(cfg.options, set.length)), rng);
    // Stop anywhere in the next unit, so the answer is not always the first picture.
    const extra = Math.floor(rng() * unit.length);
    const seq = Array.from({ length: unit.length * cfg.repeats + extra + 1 }, (_, k) => pics[unit[k % unit.length]]);
    const answer = seq.pop()!;
    const others = pics.filter((p) => p !== answer);
    return { shown: seq, answer, options: shuffle([answer, ...others.slice(0, cfg.options - 1)], rng) };
  };
  const rows = new Set(asked);
  return deal(PATTERN_SETS, cfg.rounds, setKey, asked, rng).map((set, i) => {
    // The same pictures come back, but in a row not seen before.
    let round = make(set, i);
    for (let guard = 0; guard < 20 && rows.has(rowKey(round.shown)); guard++) round = make(set, i);
    rows.add(rowKey(round.shown));
    return round;
  });
}

export function patternStars(mistakes: number, rounds: number): number {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
