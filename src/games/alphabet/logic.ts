import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { LETTERS } from "./letters";

export interface FindConfig {
  options: number;
  rounds: number;
  /** Letters the rounds are drawn from. */
  pool: string[];
  /** Show the picture word under each letter (easier). */
  pictures: boolean;
  /** Share of rounds that show only small letters (a b c). */
  lowercase: number;
}

const ALL = LETTERS.map((l) => l.id);

export function findConfig(age: PlayLevel): FindConfig {
  switch (age) {
    case 2:
      return { options: 2, rounds: 5, pool: ALL.slice(0, 6), pictures: true, lowercase: 0 };
    case 3:
      return { options: 3, rounds: 6, pool: ALL.slice(0, 10), pictures: true, lowercase: 0 };
    case 4:
      return { options: 4, rounds: 8, pool: ALL, pictures: false, lowercase: 0.25 };
    case 5:
      return { options: 6, rounds: 10, pool: ALL, pictures: false, lowercase: 0.5 };
    default:
      return { options: 8, rounds: 12, pool: ALL, pictures: false, lowercase: 0.5 };
  }
}

export interface FindRound {
  answer: string;
  options: string[];
  /** Show and ask for the small letter. */
  lower?: boolean;
}

/** Rounds with distinct answers where the pool allows, never the same letter twice in a row. */
export function buildFindRounds(cfg: FindConfig, rng: Rng = Math.random, asked: Asked = []): FindRound[] {
  const lowerRounds = Math.round(cfg.rounds * cfg.lowercase);
  return deal(cfg.pool, cfg.rounds, (id) => id, asked, rng).map((answer, i) => {
    const others = sample(
      cfg.pool.filter((x) => x !== answer),
      cfg.options - 1,
      rng,
    );
    // Small letters come in the second half, once the big ones are warmed up.
    const lower = i >= cfg.rounds - lowerRounds;
    return { answer, options: shuffle([answer, ...others], rng), ...(lower ? { lower } : {}) };
  });
}

export function findStars(mistakes: number, rounds: number) {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}

/** Saved state of the ABC board: which letters the child has listened to. */
export function heardFrom(saved: unknown): string[] {
  if (!saved || typeof saved !== "object") return [];
  const heard = (saved as { heard?: unknown }).heard;
  return Array.isArray(heard) ? heard.filter((x): x is string => typeof x === "string" && ALL.includes(x)) : [];
}
