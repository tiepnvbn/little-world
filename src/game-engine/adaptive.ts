import type { AgeGroup } from "./types";

/**
 * Difficulty that follows the child: every game plays at the child's age, one
 * step harder after three 3-star games in a row, or one step easier after two
 * 1-star games in a row. One step either way at most, so the game never moves
 * far from the age a parent chose.
 */
export interface AdaptiveState {
  /** -1 easier, 0 at age, 1 harder. */
  ageStep?: number;
  /** Stars of the latest games since the last change, newest last. */
  recentStars?: number[];
}

const UP_AFTER = 3;
const DOWN_AFTER = 2;

/** `maxStep` 0 for staged games: stages already make them harder, adaptive only eases. */
export function afterGame(s: AdaptiveState, stars: number, maxStep = 1): Required<AdaptiveState> {
  const step = s.ageStep ?? 0;
  const recent = [...(s.recentStars ?? []), stars].slice(-UP_AFTER);
  if (step < maxStep && recent.length >= UP_AFTER && recent.every((x) => x >= 3)) return { ageStep: step + 1, recentStars: [] };
  const last = recent.slice(-DOWN_AFTER);
  if (step > -1 && last.length >= DOWN_AFTER && last.every((x) => x <= 1)) return { ageStep: step - 1, recentStars: [] };
  return { ageStep: step, recentStars: recent };
}

/** The age a game plays at. */
export function playAge(age: AgeGroup, s: AdaptiveState | undefined, on: boolean): AgeGroup {
  if (!on) return age;
  return Math.max(2, Math.min(5, age + (s?.ageStep ?? 0))) as AgeGroup;
}
