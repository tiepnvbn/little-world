import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { PAIRS, mixedUp } from "./data";

export interface PairsConfig {
  rounds: number;
  options: number;
}

export function pairsConfig(age: PlayLevel): PairsConfig {
  return age <= 2 ? { rounds: 4, options: 2 } : age === 3 ? { rounds: 5, options: 3 } : age <= 5 ? { rounds: 6, options: 4 } : { rounds: 8, options: 5 };
}

export interface PairsRound {
  /** The pair whose first thing is shown. */
  pair: string;
  /** Pair ids whose second things are the choices. */
  options: string[];
}

export function buildPairsRounds(cfg: PairsConfig, rng: Rng = Math.random, asked: Asked = []): PairsRound[] {
  return deal(PAIRS, cfg.rounds, (p) => p.id, asked, rng).map((p) => ({
    pair: p.id,
    options: shuffle([p.id, ...sample(PAIRS.filter((x) => x.id !== p.id && !mixedUp(p.id, x.id)), cfg.options - 1, rng).map((x) => x.id)], rng),
  }));
}
