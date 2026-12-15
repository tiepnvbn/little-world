import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { ANIMALS, type Animal } from "@/games/animal-sounds/data";

/** Animals whose shadows are easy to tell apart (the chick looks like the duck). */
export const SHADOW_ANIMALS: Animal[] = ANIMALS.filter((a) => a.id !== "chick");

export interface ShadowConfig {
  options: number;
  rounds: number;
}

export function shadowConfig(age: PlayLevel): ShadowConfig {
  switch (age) {
    case 2:
      return { options: 2, rounds: 5 };
    case 3:
      return { options: 3, rounds: 6 };
    case 4:
      return { options: 4, rounds: 6 };
    case 5:
      return { options: 4, rounds: 8 };
    default:
      return { options: 6, rounds: 8 };
  }
}

export interface ShadowRound {
  answer: string;
  options: string[];
}

export function buildShadowRounds(cfg: ShadowConfig, rng: Rng = Math.random): ShadowRound[] {
  const answers: Animal[] = [];
  while (answers.length < cfg.rounds) answers.push(...shuffle(SHADOW_ANIMALS, rng));
  return answers.slice(0, cfg.rounds).map((a) => {
    const others = sample(
      SHADOW_ANIMALS.filter((x) => x.id !== a.id),
      cfg.options - 1,
      rng,
    );
    return { answer: a.id, options: shuffle([a, ...others], rng).map((x) => x.id) };
  });
}
