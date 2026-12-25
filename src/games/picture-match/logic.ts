import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { COLORS, OBJECTS } from "@/games/color-matching/data";
import { PIE_THEMES } from "./pies";
import { SCENES } from "./scenes";

/* ------------------------------------------------------------------ */
/* Ghép phần còn thiếu: a round shape with one slice cut out.          */
/* ------------------------------------------------------------------ */

export interface SliceConfig {
  rounds: number;
  options: number;
  /** How many equal slices the whole shape can be cut into. */
  wholes: number[];
  /** Slice sizes (1/n) the answer choices are drawn from. */
  pool: number[];
}

export function sliceConfig(age: PlayLevel): SliceConfig {
  switch (age) {
    case 2:
      return { rounds: 5, options: 2, wholes: [2, 4], pool: [2, 4] };
    case 3:
      return { rounds: 6, options: 3, wholes: [2, 3, 4], pool: [2, 3, 4] };
    case 4:
      return { rounds: 6, options: 3, wholes: [3, 4, 6], pool: [2, 3, 4, 6] };
    case 5:
      return { rounds: 8, options: 4, wholes: [4, 6, 8], pool: [2, 3, 4, 6, 8] };
    default:
      return { rounds: 10, options: 4, wholes: [6, 8], pool: [3, 4, 6, 8] };
  }
}

export interface SliceRound {
  theme: string;
  /** The shape is cut into this many slices; the answer is a 1/n slice. */
  slices: number;
  /** Which slice is missing (0 = starting at 12 o'clock, clockwise). */
  missing: number;
  /** Slice sizes offered, as n for 1/n. Contains `slices` once. */
  options: number[];
}

const cutKey = (theme: string, slices: number, missing: number) => `${theme}/${slices}/${missing}`;
/** What a round is remembered by: the very cut, then the food. */
export const sliceKeys = (r: SliceRound) => [cutKey(r.theme, r.slices, r.missing), r.theme];

export function buildSliceRounds(cfg: SliceConfig, rng: Rng = Math.random, asked: Asked = []): SliceRound[] {
  return deal(PIE_THEMES.map((t) => t.id), cfg.rounds, (id) => id, asked, rng).map((theme) => {
    // The same cake may come back, cut another way.
    const cuts = cfg.wholes.flatMap((slices) => Array.from({ length: slices }, (_, missing) => ({ slices, missing })));
    const [{ slices, missing }] = deal(cuts, 1, (c) => cutKey(theme, c.slices, c.missing), asked, rng);
    const others = sample(cfg.pool.filter((n) => n !== slices), cfg.options - 1, rng);
    return { theme, slices, missing, options: shuffle([slices, ...others], rng) };
  });
}

/* ------------------------------------------------------------------ */
/* Ghép hai nửa: find the other half of a picture.                     */
/* ------------------------------------------------------------------ */

export type Split = "v" | "h";

export interface HalvesConfig {
  rounds: number;
  options: number;
  /** Distractors always have a different colour (easier). */
  distinctColors: boolean;
  /** Also cut pictures top / bottom, not only left / right. */
  horizontal: boolean;
}

export function halvesConfig(age: PlayLevel): HalvesConfig {
  switch (age) {
    case 2:
      return { rounds: 5, options: 2, distinctColors: true, horizontal: false };
    case 3:
      return { rounds: 6, options: 3, distinctColors: true, horizontal: false };
    case 4:
      return { rounds: 6, options: 3, distinctColors: false, horizontal: true };
    case 5:
      return { rounds: 8, options: 4, distinctColors: false, horizontal: true };
    default:
      return { rounds: 10, options: 5, distinctColors: false, horizontal: true };
  }
}

export interface HalvesRound {
  object: string;
  split: Split;
  options: string[];
}

export function objectById(id: string) {
  return OBJECTS.find((o) => o.id === id)!;
}

export function objectHex(id: string) {
  const o = objectById(id);
  return COLORS.find((c) => c.id === o.color)!.hex;
}

export function buildHalvesRounds(cfg: HalvesConfig, rng: Rng = Math.random, asked: Asked = []): HalvesRound[] {
  return deal(OBJECTS.map((o) => o.id), cfg.rounds, (id) => id, asked, rng).map((object) => {
    const color = objectById(object).color;
    let pool = OBJECTS.filter((o) => o.id !== object);
    if (cfg.distinctColors) {
      // One object per other colour, so no two choices share a colour.
      pool = shuffle(pool, rng).filter((o, i, all) => o.color !== color && all.findIndex((x) => x.color === o.color) === i);
    }
    const others = sample(pool, cfg.options - 1, rng).map((o) => o.id);
    const split: Split = cfg.horizontal && rng() < 0.5 ? "h" : "v";
    return { object, split, options: shuffle([object, ...others], rng) };
  });
}

/* ------------------------------------------------------------------ */
/* Mảnh ghép còn thiếu: a picture cut in a grid with one piece missing. */
/* ------------------------------------------------------------------ */

export interface PieceConfig {
  rounds: number;
  grid: 2 | 3;
  options: number;
  /** How many wrong choices are other pieces of the same picture (harder). */
  samePicture: number;
}

export function pieceConfig(age: PlayLevel): PieceConfig {
  switch (age) {
    case 2:
      return { rounds: 4, grid: 2, options: 2, samePicture: 0 };
    case 3:
      return { rounds: 5, grid: 2, options: 3, samePicture: 0 };
    case 4:
      return { rounds: 5, grid: 2, options: 3, samePicture: 1 };
    case 5:
      return { rounds: 6, grid: 3, options: 4, samePicture: 2 };
    default:
      return { rounds: 8, grid: 3, options: 5, samePicture: 3 };
  }
}

export interface Piece {
  scene: string;
  cell: number;
}

export interface PieceRound {
  scene: string;
  grid: 2 | 3;
  missing: number;
  options: Piece[];
}

const cellKey = (scene: string, grid: number, cell: number) => `${scene}/${grid}/${cell}`;
/** What a round is remembered by: the very hole, then the picture. */
export const pieceKeys = (r: PieceRound) => [cellKey(r.scene, r.grid, r.missing), r.scene];

export function buildPieceRounds(cfg: PieceConfig, rng: Rng = Math.random, asked: Asked = []): PieceRound[] {
  const cells = cfg.grid * cfg.grid;
  return deal(SCENES.map((s) => s.id), cfg.rounds, (id) => id, asked, rng).map((scene) => {
    const [missing] = deal(Array.from({ length: cells }, (_, i) => i), 1, (cell) => cellKey(scene, cfg.grid, cell), asked, rng);
    const alike = cfg.grid === 3 ? (SCENES.find((s) => s.id === scene)?.alike ?? []).filter((g) => g.includes(missing)).flat() : [];
    const same = sample(
      Array.from({ length: cells }, (_, i) => i).filter((i) => i !== missing && !alike.includes(i)),
      cfg.samePicture,
      rng,
    ).map((cell) => ({ scene, cell }));
    // Pieces from other pictures, cut from the same spot so the outline alone gives nothing away.
    const otherScenes = sample(SCENES.map((s) => s.id).filter((s) => s !== scene), cfg.options - 1 - same.length, rng);
    const other = otherScenes.map((s) => ({ scene: s, cell: missing }));
    return { scene, grid: cfg.grid, missing, options: shuffle([{ scene, cell: missing }, ...same, ...other], rng) };
  });
}

export function matchStars(mistakes: number, rounds: number): number {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
