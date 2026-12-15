import type { PlayLevel } from "@/game-engine/types";
import { shuffle, type Rng } from "@/game-engine/random";

/**
 * "Find it" game played inside the picture-word lessons: hear an English word,
 * tap that thing in the 3D scene. Pure helpers, kept apart for tests.
 */

/** Body parts a 2–3 year old knows first; older children get every part. */
export const EASY_BODY_PARTS = ["head", "hair", "eye", "ear", "nose", "mouth", "hand", "tummy", "leg", "foot"];

/** Words asked in one round. */
export function findRoundLength(age: PlayLevel): number {
  return age <= 2 ? 3 : 5;
}

/** Words to ask about, for the child's age. */
export function findPool(ids: string[], age: PlayLevel, easy?: string[]): string[] {
  if (!easy || age > 3) return ids;
  const small = ids.filter((id) => easy.includes(id));
  return small.length > 0 ? small : ids;
}

/** `n` targets from the pool, no word twice in a row and none repeated until the pool runs out. */
export function buildFindTargets(pool: string[], n: number, rng: Rng = Math.random): string[] {
  if (pool.length === 0) return [];
  const out: string[] = [];
  while (out.length < n) {
    let next = shuffle(pool, rng);
    if (next.length > 1 && next[0] === out[out.length - 1]) next = [...next.slice(1), next[0]];
    out.push(...next);
  }
  return out.slice(0, n);
}

/** Never fewer than one star: a small child is never punished. */
export function findStars(mistakes: number): number {
  return mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
}

/** Wrong taps on one word before the scene shows where it is. */
export const HINT_AFTER = 2;
