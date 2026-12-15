import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { DIGIT_GLYPHS, LETTER_GLYPHS, type Stroke } from "./glyphs";

export interface TraceConfig {
  rounds: number;
  /** Glyph ids to pick from. */
  pool: string[];
  /** How far (in box units) the finger may stray from the line. */
  tolerance: number;
}

const EASY = ["1", "7", "0", "L", "T", "I", "V", "O"];
const digits = DIGIT_GLYPHS.map((g) => g.id);
const letters = LETTER_GLYPHS.map((g) => g.id);

export function traceConfig(age: PlayLevel): TraceConfig {
  switch (age) {
    case 2:
      return { rounds: 4, pool: EASY, tolerance: 18 };
    case 3:
      return { rounds: 5, pool: digits, tolerance: 16 };
    case 4:
      return { rounds: 6, pool: [...digits, ...letters], tolerance: 14 };
    case 5:
      return { rounds: 8, pool: [...digits, ...letters], tolerance: 12 };
    default:
      return { rounds: 10, pool: [...digits, ...letters], tolerance: 10 };
  }
}

export function buildTraceRounds(cfg: TraceConfig, rng: Rng = Math.random): string[] {
  const out: string[] = [];
  while (out.length < cfg.rounds) out.push(...shuffle(cfg.pool, rng));
  // No glyph twice in one game when the pool is big enough.
  return cfg.pool.length >= cfg.rounds ? sample(cfg.pool, cfg.rounds, rng) : out.slice(0, cfg.rounds);
}

/** How many points ahead the finger may jump in one move (about 16 units). */
export const LOOKAHEAD = 8;

/**
 * Moves the traced progress along a stroke. `at` is the index reached so far;
 * returns the furthest point within `lookahead` points ahead that the finger
 * is near, or `at` when the finger is off the line. Progress never goes back,
 * so a closed loop can't be short-cut.
 */
export function advance(stroke: Stroke, at: number, x: number, y: number, tolerance: number, lookahead = LOOKAHEAD): number {
  let best = at;
  const end = Math.min(stroke.length - 1, at + lookahead);
  for (let i = at; i <= end; i++) {
    const [px, py] = stroke[i];
    if (Math.hypot(px - x, py - y) <= tolerance) best = i;
  }
  return best;
}

/** Whether the finger is close enough to the current point to start or resume a stroke. */
export function canStart(stroke: Stroke, at: number, x: number, y: number, tolerance: number): boolean {
  const [px, py] = stroke[Math.min(at, stroke.length - 1)];
  return Math.hypot(px - x, py - y) <= tolerance * 1.4;
}

/** A stroke counts as done a couple of points before its very end. */
export const strokeDone = (stroke: Stroke, at: number) => at >= stroke.length - 3;
