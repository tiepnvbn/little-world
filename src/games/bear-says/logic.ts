import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { MOVES } from "./data";

export interface BearConfig {
  rounds: number;
  /** Rounds where Bunny, not Bear, gives the move: the child stays still. Only for 5-year-olds. */
  tricks: number;
  /** Seconds to move before the "done" button shows. */
  moveSecs: number;
}

export function bearConfig(age: PlayLevel): BearConfig {
  if (age <= 2) return { rounds: 5, tricks: 0, moveSecs: 5 };
  if (age === 3) return { rounds: 6, tricks: 0, moveSecs: 4 };
  if (age === 4) return { rounds: 7, tricks: 0, moveSecs: 4 };
  if (age === 5) return { rounds: 8, tricks: 3, moveSecs: 3 };
  return { rounds: 10, tricks: 4, moveSecs: 3 };
}

export interface BearRound {
  move: string;
  /** True when Bunny says it: don't move. */
  trick: boolean;
}

export function buildBearRounds(cfg: BearConfig, rng: Rng = Math.random, asked: Asked = []): BearRound[] {
  const moves = deal(MOVES, cfg.rounds, (x) => x.id, asked, rng).map((x) => x.id);
  // The first round is always Bear, so the child learns the game first.
  const trickAt = new Set(shuffle(Array.from({ length: cfg.rounds - 1 }, (_, i) => i + 1), rng).slice(0, cfg.tricks));
  return moves.map((move, i) => ({ move, trick: trickAt.has(i) }));
}
