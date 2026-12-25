import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { SEQ_STORIES } from "./data";

export interface SeqConfig {
  rounds: number;
  /** Longest story in pictures. */
  maxSteps: number;
}

export function seqConfig(age: PlayLevel): SeqConfig {
  return age <= 3 ? { rounds: 3, maxSteps: 3 } : age === 4 ? { rounds: 4, maxSteps: 4 } : age === 5 ? { rounds: 5, maxSteps: 4 } : { rounds: 6, maxSteps: 4 };
}

export interface SeqRound {
  story: string;
  /** Step indexes in the order the cards are laid out. */
  deck: number[];
}

export function buildSeqRounds(cfg: SeqConfig, rng: Rng = Math.random, asked: Asked = []): SeqRound[] {
  const pool = SEQ_STORIES.filter((s) => s.steps.length <= cfg.maxSteps);
  return deal(pool, Math.min(cfg.rounds, pool.length), (s) => s.id, asked, rng)
    .sort((a, b) => a.steps.length - b.steps.length)
    .map((st) => {
      const order = st.steps.map((_, i) => i);
      let deck = shuffle(order, rng);
      // Never hand out the cards already in order.
      while (deck.every((v, i) => v === i)) deck = shuffle(order, rng);
      return { story: st.id, deck };
    });
}
