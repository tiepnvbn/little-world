import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { ANIMALS, type Animal } from "./data";

export interface AnimalConfig {
  options: number;
  rounds: number;
  /** Say the animal's name in the prompt (easier). */
  nameHint: boolean;
}

export function animalConfig(age: PlayLevel): AnimalConfig {
  switch (age) {
    case 2:
      return { options: 2, rounds: 5, nameHint: true };
    case 3:
      return { options: 3, rounds: 6, nameHint: false };
    case 4:
      return { options: 4, rounds: 6, nameHint: false };
    case 5:
      return { options: 6, rounds: 8, nameHint: false };
    default:
      return { options: 6, rounds: 10, nameHint: false };
  }
}

export interface AnimalRound {
  answer: string;
  options: string[];
}

/** Builds rounds with distinct answers (as far as the pool allows). */
export function buildAnimalRounds(cfg: AnimalConfig, rng: Rng = Math.random, asked: Asked = []): AnimalRound[] {
  return deal(ANIMALS, cfg.rounds, (a) => a.id, asked, rng).map((a) => {
    const others = sample(
      ANIMALS.filter((x) => x.id !== a.id && !a.near?.includes(x.id) && !x.near?.includes(a.id)),
      cfg.options - 1,
      rng,
    );
    return { answer: a.id, options: shuffle([a, ...others], rng).map((x) => x.id) };
  });
}

export function animalById(id: string): Animal {
  return ANIMALS.find((a) => a.id === id)!;
}

export function starsFor(mistakes: number, rounds: number): number {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
