/**
 * What a scene of "Phim cùng Gấu" is told while the child plays with it. A scene
 * is a plain function of this: the clock, and when the child did what. So Little
 * Bear can take the umbrella the moment it is picked, and still hold it later.
 * Stage size, feet and safe edges are the same as in the story films (see
 * stories/film/kit).
 */
import type { ReactNode } from "react";
import { steady } from "@/games/stories/film/kit";

export type Pt = [x: number, y: number];

export interface Play {
  /** Seconds since the scene began. */
  t: number;
  /** How many things are done: taps, things counted, steps of a rub. */
  n: number;
  /** The things done, in the order the child did them. */
  done: number[];
  /** Seconds since thing `i` was done, or -1. */
  ago: (i: number) => number;
  /** Seconds since the newest thing was done, or -1. */
  last: number;
  /** The good option picked, or -1, and how long ago. */
  pick: number;
  picked: number;
  /** The option (or thing) that was not it, and how long ago; -1 again after a moment. */
  wrong: number;
  oops: number;
  /** Seconds since the whole scene was solved, or -1. */
  over: number;
  /** How clean each rubbed spot is, 0 to 1. */
  clean: number[];
  /** The finger on the stage while it rubs, or where it was last. */
  at: Pt | null;
  /** Choices made earlier in the episode (the colour of the wrapping paper). */
  keep: Record<string, number>;
}

/** A place the child can tap, in the scene's own units. */
export interface Spot {
  x: number;
  y: number;
  r: number;
}
/** A place to rub: what step it belongs to, and how far the finger must move over it. */
export interface Rub extends Spot {
  step: number;
  need: number;
}

export interface Scene {
  /** Seconds the scene needs to tell its part before it may go on. */
  min: number;
  draw: (p: Play) => ReactNode;
  /** Where to look: the camera is shared by the picture and the spots to tap. */
  cam?: (p: Play) => { x?: number; y?: number; z?: number };
  /** Things to tap. In a "choose" scene they are the options, inside the picture. */
  spots?: (p: Play) => Spot[];
  /** Things to rub with the finger. */
  rubs?: Rub[];
  /** Pictures on the answer buttons beside the stage, each around (0, 0), 100 × 100. */
  options?: ReactNode[];
  /** The story is far enough for the child to join in: an earlier tap jumps here. */
  ready?: number;
  /** Seconds to show what came of it before the next scene. */
  hold?: number;
  /** The moment shown when motion is turned off (`min` if not given). */
  still?: number;
}

export const REST: Play = { t: 0, n: 0, done: [], ago: () => -1, last: -1, pick: -1, picked: -1, wrong: -1, oops: -1, over: -1, clean: [], at: null, keep: {} };

/** How long the picture shows what comes of a wrong answer. */
export const OOPS_SECONDS = 3;

/** Into something and out again: 0 → 1 between a and b, back to 0 between c and d. */
export const inOut = (t: number, a: number, b: number, c: number, d: number) => {
  const k = Math.min(steady(t, a, b), 1 - steady(t, c, d));
  return t < a ? 0 : k * k * (3 - 2 * k);
};

/** Pops up a little too big, then settles: 0 → 1. */
export const pop = (t: number, a = 0, d = 0.45) => {
  const k = steady(t, a, a + d);
  return k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
};
