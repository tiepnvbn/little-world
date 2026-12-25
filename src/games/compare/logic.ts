import type { PlayLevel } from "@/game-engine/types";
import { deck, type Asked } from "@/game-engine/deck";
import { pick, shuffle, type Rng } from "@/game-engine/random";

export type CompareKind = "big" | "small" | "order" | "more" | "fewer";

export interface CompareConfig {
  rounds: number;
  kinds: CompareKind[];
  /** Pictures to compare by size. */
  count: number;
  /** Most pictures on one side when counting. */
  maxGroup: number;
  /** Smallest difference between the two sides. */
  minGap: number;
}

export function compareConfig(age: PlayLevel): CompareConfig {
  switch (age) {
    case 2:
      return { rounds: 5, kinds: ["big", "small"], count: 2, maxGroup: 4, minGap: 2 };
    case 3:
      return { rounds: 6, kinds: ["big", "small", "more"], count: 3, maxGroup: 5, minGap: 2 };
    case 4:
      return { rounds: 6, kinds: ["big", "small", "more", "fewer", "order"], count: 3, maxGroup: 7, minGap: 1 };
    case 5:
      return { rounds: 8, kinds: ["big", "small", "more", "fewer", "order"], count: 4, maxGroup: 9, minGap: 1 };
    default:
      return { rounds: 10, kinds: ["more", "fewer", "order", "big", "small"], count: 4, maxGroup: 10, minGap: 1 };
  }
}

export const COMPARE_EMOJI = ["🐘", "🐻", "🐱", "🐶", "🍎", "⭐", "🎈", "🐟", "🚗", "🌸", "🐢", "🍓", "🐥", "⚽", "🐰", "🦋", "🌻", "🍌", "🚌", "🎁"];

export interface SizeRound {
  kind: "big" | "small" | "order";
  emoji: string;
  sizes: number[];
}
export interface CountRound {
  kind: "more" | "fewer";
  emoji: string;
  counts: [number, number];
}
export type CompareRound = SizeRound | CountRound;

export const isCount = (r: CompareRound): r is CountRound => r.kind === "more" || r.kind === "fewer";

/** Evenly spaced sizes from 0.35 to 1, shuffled. */
function sizes(n: number, rng: Rng): number[] {
  return shuffle(
    Array.from({ length: n }, (_, i) => +(0.35 + (0.65 * i) / (n - 1)).toFixed(2)),
    rng,
  );
}

const pairKey = ([a, b]: readonly number[]) => `${Math.min(a, b)}<${Math.max(a, b)}`;
/** What a round is remembered by: the two amounts (when counting), then the picture. */
export const compareKeys = (r: CompareRound) => (isCount(r) ? [pairKey(r.counts), r.emoji] : [r.emoji]);

export function buildCompareRounds(cfg: CompareConfig, rng: Rng = Math.random, asked: Asked = []): CompareRound[] {
  // Every kind comes up, then the rest at random.
  const kinds = [...cfg.kinds];
  while (kinds.length < cfg.rounds) kinds.push(pick(cfg.kinds, rng));
  const emojis = deck(COMPARE_EMOJI, cfg.rounds, (e) => e, asked, rng);
  const pairs: [number, number][] = [];
  for (let a = 1; a <= cfg.maxGroup - cfg.minGap; a++) for (let b = a + cfg.minGap; b <= cfg.maxGroup; b++) pairs.push([a, b]);
  const amounts = deck(pairs, cfg.rounds, pairKey, asked, rng);
  return shuffle(kinds.slice(0, cfg.rounds), rng).map((kind): CompareRound => {
    const emoji = emojis.draw();
    if (kind === "more" || kind === "fewer") {
      const [a, b] = amounts.draw();
      return { kind, emoji, counts: rng() < 0.5 ? [a, b] : [b, a] };
    }
    return { kind, emoji, sizes: sizes(kind === "order" ? Math.max(3, cfg.count) : cfg.count, rng) };
  });
}

/** Index of the right answer for big/small/more/fewer rounds. */
export function answerOf(r: CompareRound): number {
  if (isCount(r)) {
    const more = r.counts[0] > r.counts[1] ? 0 : 1;
    return r.kind === "more" ? more : 1 - more;
  }
  const best = r.kind === "small" ? Math.min(...r.sizes) : Math.max(...r.sizes);
  return r.sizes.indexOf(best);
}

/** For order rounds: picture indexes from smallest to biggest. */
export const orderOf = (s: number[]) => s.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
