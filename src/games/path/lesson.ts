import type { TripStop } from "@/game-engine/trip";
import { DAYS_PER_WEEK, LESSON_COUNT, lessonPlace } from "./plan";

/** A lively game of the app half way through each lesson: thinking, moving, looking after oneself. */
const BREAKS: string[][] = [
  // Day 1: thinking.
  ["pattern", "odd-one", "sequence", "memory", "sorting", "missing-piece"],
  // Day 2: up on their feet.
  ["bear-says"],
  // Day 3: ready for class: habits, safety, getting on with others.
  ["habits", "kind-choices", "safety", "feelings"],
  // Day 4: attention and small hands.
  ["dots", "missing-piece", "position", "memory", "riddle", "shape-puzzle"],
  // Day 5: music, or up again.
  ["xylophone", "bear-says"],
];

/** The three times the same ten questions are asked: before, half way, at the end. */
export type TestId = "start" | "middle" | "end";
export const TEST_LESSON: Record<TestId, number> = { start: 1, middle: 6 * DAYS_PER_WEEK, end: LESSON_COUNT };
export const testOf = (lesson: number): TestId | null => (Object.keys(TEST_LESSON) as TestId[]).find((t) => TEST_LESSON[t] === lesson) ?? null;

const stepHref = (id: string, lesson: number, i: number) => `/games/${id}?lesson=${lesson}&step=${i}${id === "episodes" ? "&ep=next" : ""}`;

/** The stops of a lesson, in order. */
export function lessonStops(lesson: number): TripStop[] {
  const { week, day } = lessonPlace(lesson);
  const rest = day <= 5 ? BREAKS[day - 1][(week - 1) % BREAKS[day - 1].length] : "";
  let ids: string[];
  if (lesson === 1) ids = ["path-test", "path-sound", rest, "path-write", "path-math"];
  else if (day <= 5) ids = ["path-review", "path-sound", rest, "path-build", "path-write", "path-math"];
  else ids = ["path-story", "path-review", "path-build", testOf(lesson) ? "path-test" : "path-check", "episodes"];
  // Lesson 2 has only two letters behind it, and asks for them again anyway: nothing to look back on yet.
  if (lesson === 2) ids = ids.filter((x) => x !== "path-review");
  return ids.map((id, i) => ({ id, href: stepHref(id, lesson, i) }));
}
