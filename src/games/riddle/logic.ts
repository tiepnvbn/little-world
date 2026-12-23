import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { TOOLS, alsoDoes } from "./data";

export interface RiddleConfig {
  rounds: number;
  options: number;
}

export function riddleConfig(age: PlayLevel): RiddleConfig {
  return age <= 3 ? { rounds: 5, options: 3 } : age === 4 ? { rounds: 6, options: 4 } : age === 5 ? { rounds: 7, options: 4 } : { rounds: 9, options: 5 };
}

export interface RiddleRound {
  answer: string;
  options: string[];
}

export function buildRiddleRounds(cfg: RiddleConfig, rng: Rng = Math.random): RiddleRound[] {
  return sample(TOOLS, cfg.rounds, rng).map((t) => ({
    answer: t.id,
    options: shuffle([t.id, ...sample(TOOLS.filter((x) => x.id !== t.id && !alsoDoes(t.id, x.id)), cfg.options - 1, rng).map((x) => x.id)], rng),
  }));
}
