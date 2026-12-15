import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { SORT_SETS } from "@/games/sorting/data";

export interface OddConfig {
  /** Pictures on the board: all but one from the same group. */
  options: number;
  rounds: number;
}

export function oddConfig(age: PlayLevel): OddConfig {
  switch (age) {
    case 2:
      return { options: 3, rounds: 4 };
    case 3:
      return { options: 4, rounds: 5 };
    case 4:
      return { options: 4, rounds: 6 };
    case 5:
      return { options: 5, rounds: 8 };
    default:
      return { options: 6, rounds: 10 };
  }
}

export interface OddRound {
  items: string[];
  odd: string;
}

export function buildOddRounds(cfg: OddConfig, rng: Rng = Math.random): OddRound[] {
  const out: OddRound[] = [];
  let lastOdd = "";
  while (out.length < cfg.rounds) {
    const set = SORT_SETS[Math.floor(rng() * SORT_SETS.length)];
    const [main, other] = shuffle(set.groups, rng);
    const odd = sample(other.items, 1, rng)[0];
    if (odd.id === lastOdd) continue;
    lastOdd = odd.id;
    const rest = sample(main.items, cfg.options - 1, rng);
    out.push({ items: shuffle([odd, ...rest], rng).map((i) => i.id), odd: odd.id });
  }
  return out;
}
