import type { PlayLevel } from "@/game-engine/types";
import { deck, hand, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { SHAPES } from "./shapes";

export interface PuzzleConfig {
  pieces: number;
  boards: number;
  /** Tint empty slots with the piece colour (easier). */
  colorHint: boolean;
  pool: string[];
}

const BASIC = ["circle", "square", "triangle", "star", "heart"];

export function puzzleConfig(age: PlayLevel): PuzzleConfig {
  switch (age) {
    case 2:
      return { pieces: 2, boards: 3, colorHint: true, pool: ["circle", "square", "triangle"] };
    case 3:
      return { pieces: 3, boards: 3, colorHint: true, pool: BASIC };
    case 4:
      return { pieces: 4, boards: 3, colorHint: false, pool: [...BASIC, "rectangle"] };
    case 5:
      return { pieces: 5, boards: 4, colorHint: false, pool: SHAPES.map((s) => s.id) };
    default:
      return { pieces: 6, boards: 4, colorHint: false, pool: SHAPES.map((s) => s.id) };
  }
}

export interface PuzzleBoard {
  slots: string[];
  tray: string[];
}

export function buildBoards(cfg: PuzzleConfig, rng: Rng = Math.random, asked: Asked = []): PuzzleBoard[] {
  const pieces = Math.min(cfg.pieces, cfg.pool.length);
  const shapes = deck(cfg.pool, pieces * cfg.boards, (id) => id, asked, rng);
  return Array.from({ length: cfg.boards }, () => {
    const slots = hand(shapes, pieces);
    return { slots, tray: shuffle(slots, rng) };
  });
}

export function puzzleStars(mistakes: number, boards: number) {
  if (mistakes <= boards) return 3;
  if (mistakes <= boards * 3) return 2;
  return 1;
}
