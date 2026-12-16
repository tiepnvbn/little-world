import type { PlayLevel } from "@/game-engine/types";
import { shuffle, type Rng } from "@/game-engine/random";
import { HABITS, type Habit, type HabitStep } from "./data";

/** Pictures to choose from at each step: 2 for little ones, 3 from four years old. */
export const choiceCount = (age: PlayLevel) => (age <= 3 ? 2 : 3);

/**
 * The pictures offered for step `at`: the right one, then later steps of the
 * same habit (so the child thinks about order), then steps of other habits
 * whose picture is not in this one.
 */
export function stepChoices(habit: Habit, at: number, count: number, rng: Rng = Math.random): HabitStep[] {
  const right = habit.steps[at];
  const later = shuffle(habit.steps.slice(at + 1), rng);
  const own = new Set(habit.steps.map((s) => s.emoji));
  const others = shuffle(
    HABITS.filter((h) => h.id !== habit.id).flatMap((h) => h.steps).filter((s) => !own.has(s.emoji)),
    rng,
  );
  const pool = [...later, ...others].filter((s, i, a) => a.findIndex((x) => x.emoji === s.emoji) === i);
  return shuffle([right, ...pool.slice(0, count - 1)], rng);
}

/** Never fewer than one star. */
export const habitStars = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
