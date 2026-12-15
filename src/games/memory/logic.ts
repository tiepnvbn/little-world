import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { ANIMALS } from "@/games/animal-sounds/data";

export interface MemoryConfig {
  pairs: number;
  boards: number;
  /** Seconds every card is shown face up at the start (a peek for little ones). */
  peek: number;
}

export function memoryConfig(age: PlayLevel): MemoryConfig {
  switch (age) {
    case 2:
      return { pairs: 2, boards: 3, peek: 2 };
    case 3:
      return { pairs: 3, boards: 3, peek: 1.5 };
    case 4:
      return { pairs: 4, boards: 3, peek: 1 };
    case 5:
      return { pairs: 6, boards: 2, peek: 0 };
    default:
      return { pairs: 8, boards: 2, peek: 0 };
  }
}

/** One board: animal ids, each twice, in a random order. */
export interface MemoryBoard {
  cards: string[];
}

export function buildBoards(cfg: MemoryConfig, rng: Rng = Math.random): MemoryBoard[] {
  return Array.from({ length: cfg.boards }, () => {
    const ids = sample(ANIMALS, cfg.pairs, rng).map((a) => a.id);
    return { cards: shuffle([...ids, ...ids], rng) };
  });
}

/** Turning over two different cards is part of the game: be generous. */
export function memoryStars(misses: number, pairs: number): number {
  if (misses <= pairs * 1.5) return 3;
  if (misses <= pairs * 3) return 2;
  return 1;
}
