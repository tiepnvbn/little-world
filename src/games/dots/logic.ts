import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import type { Rng } from "@/game-engine/random";
import { DOT_SHAPES } from "./shapes";

export interface DotsConfig {
  rounds: number;
  /** Most dots in a picture. */
  maxDots: number;
  /** Fewest dots, so big children don't get the tent. */
  minDots: number;
  /** Every other picture is labelled A, B, C… instead of 1, 2, 3… */
  letters: boolean;
  /** How close (box units) a finger must come to a dot. */
  reach: number;
}

export function dotsConfig(age: PlayLevel): DotsConfig {
  switch (age) {
    case 2:
    case 3:
      return { rounds: 3, minDots: 3, maxDots: 5, letters: false, reach: 11 };
    case 4:
      return { rounds: 4, minDots: 4, maxDots: 9, letters: false, reach: 9 };
    case 5:
      return { rounds: 4, minDots: 8, maxDots: 10, letters: true, reach: 8 };
    default:
      return { rounds: 5, minDots: 7, maxDots: 10, letters: true, reach: 7 };
  }
}

export interface DotsRound {
  shape: string;
  letters: boolean;
}

export function buildDotsRounds(cfg: DotsConfig, rng: Rng = Math.random, asked: Asked = []): DotsRound[] {
  const pool = DOT_SHAPES.filter((s) => s.dots.length >= cfg.minDots && s.dots.length <= cfg.maxDots);
  const picks = deal(pool, Math.min(cfg.rounds, pool.length), (s) => s.id, asked, rng);
  return picks
    .sort((a, b) => a.dots.length - b.dots.length)
    .map((s, i) => ({ shape: s.id, letters: cfg.letters && i % 2 === 1 }));
}

/** "1".."10" or "A".."J". */
export const dotLabel = (i: number, letters: boolean) => (letters ? String.fromCharCode(65 + i) : String(i + 1));
