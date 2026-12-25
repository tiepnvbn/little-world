import type { PlayLevel } from "@/game-engine/types";
import { deal, deck, type Asked } from "@/game-engine/deck";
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

const setKey = (id: string) => `set:${id}`;
/** What a round is remembered by: the pair of groups, then the odd picture. */
export const oddKeys = (r: OddRound) => [setKey(SORT_SETS.find((s) => s.groups.some((g) => g.items.some((i) => i.id === r.odd)))!.id), r.odd];

export function buildOddRounds(cfg: OddConfig, rng: Rng = Math.random, asked: Asked = []): OddRound[] {
  const odds = SORT_SETS.map((s) => deck(s.groups.flatMap((g) => g.items), 2, (i) => i.id, asked, rng));
  return deal(SORT_SETS, cfg.rounds, (s) => setKey(s.id), asked, rng).map((set) => {
    const odd = odds[SORT_SETS.indexOf(set)].draw();
    const main = set.groups.find((g) => !g.items.includes(odd))!;
    const rest = sample(main.items, cfg.options - 1, rng);
    return { items: shuffle([odd, ...rest], rng).map((i) => i.id), odd: odd.id };
  });
}
