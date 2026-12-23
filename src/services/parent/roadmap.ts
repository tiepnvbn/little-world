"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { clearTrip, getTrip, startTrip, type Trip, type TripStop } from "@/game-engine/trip";
import { DAYS_PER_WEEK, LESSON_COUNT, WEEK_COUNT, firstLessonOf } from "@/games/path/plan";
import { lessonStops, type TestId } from "@/games/path/lesson";
import type { Area } from "@/games/path/cards";
import type { AgeGroup } from "@/game-engine/types";
import type { Lang } from "@/i18n/lang";
import { dayKey } from "./activity";

/**
 * Where the child is on the twelve-week path to first grade, kept on this
 * device per child. The path follows the child, not the calendar: a missed
 * day moves nothing, and one new lesson opens each day.
 */
export interface Score {
  day: string;
  right: number;
  total: number;
  /** Right and asked, per area. */
  areas: Partial<Record<Area, [right: number, asked: number]>>;
}

export interface RoadmapState {
  v: 1;
  /** Lesson to do next, 1–72; 73 once the path is finished. */
  next: number;
  /** Lesson → day it was (last) finished. */
  done: Record<string, string>;
  /** Weekly "what I remember" results. */
  checks: Record<string, Score>;
  /** The same ten questions before, half way and at the end. */
  tests: Partial<Record<TestId, Score>>;
  /** Day a parent opened one more lesson. */
  extra?: string;
  /** A parent put the path on the home screen of a four-year-old (from five it is always there). */
  on?: boolean;
}

/** Whether the child finds the path on the home screen. Always in Vietnamese, so not in English mode. */
export const roadmapShown = (s: RoadmapState, age: AgeGroup, lang: Lang) => lang !== "en" && (age >= 5 || (age === 4 && !!s.on));

export const showRoadmap = (childId: string, on: boolean) => writeKey(keyFor(childId), { ...getRoadmap(childId), on });

export const EMPTY_ROADMAP: RoadmapState = { v: 1, next: 1, done: {}, checks: {}, tests: {} };

const keyFor = (childId: string) => `roadmap:${childId}`;

export const getRoadmap = (childId: string) => readKey<RoadmapState>(keyFor(childId), EMPTY_ROADMAP);

export type LessonState = "done" | "open" | "tomorrow" | "later";

/** How a lesson stands on a day (pure). */
export function lessonState(s: RoadmapState, lesson: number, today: string): LessonState {
  if (s.done[lesson]) return "done";
  if (lesson !== s.next) return "later";
  const didOne = Object.values(s.done).includes(today);
  return didOne && s.extra !== today ? "tomorrow" : "open";
}

/** Notes a finished lesson; the next one opens the day after (pure). */
export function withDone(s: RoadmapState, lesson: number, today: string): RoadmapState {
  // Going over an old lesson again does not use up today's new one.
  if (s.done[lesson]) return s;
  const next = lesson === s.next ? Math.min(lesson + 1, LESSON_COUNT + 1) : s.next;
  return { ...s, next, done: { ...s.done, [lesson]: today }, extra: s.extra === today ? undefined : s.extra };
}

export function markLessonDone(childId: string, lesson: number, now = new Date()) {
  const cur = getRoadmap(childId);
  const next = withDone(cur, lesson, dayKey(now));
  if (next !== cur) writeKey(keyFor(childId), next);
}

export function saveCheck(childId: string, week: number, score: Score) {
  const cur = getRoadmap(childId);
  writeKey(keyFor(childId), { ...cur, checks: { ...cur.checks, [week]: score } });
}

/** Keeps the first result: playing the lesson again must not rewrite where the child started. */
export function saveTest(childId: string, id: TestId, score: Score) {
  const cur = getRoadmap(childId);
  if (cur.tests[id]) return;
  writeKey(keyFor(childId), { ...cur, tests: { ...cur.tests, [id]: score } });
}

/** A parent lets the child do one more lesson today. */
export function openOneMore(childId: string, now = new Date()) {
  writeKey(keyFor(childId), { ...getRoadmap(childId), extra: dayKey(now) });
}

/** A parent moves the child to the start of a week (one who knows the letters already, or needs to go back). */
export function goToWeek(childId: string, week: number, now = new Date()) {
  const cur = getRoadmap(childId);
  const next = firstLessonOf(week);
  // Lessons from there on are to be done again.
  const done = Object.fromEntries(Object.entries(cur.done).filter(([l]) => Number(l) < next));
  writeKey(keyFor(childId), { ...cur, next, done, extra: dayKey(now) });
  clearTrip(childId, "lesson");
}

export function clearRoadmap(childId: string) {
  writeKey(keyFor(childId), EMPTY_ROADMAP);
  clearTrip(childId, "lesson");
}

/** Opens a lesson: goes on where the child stopped, or starts it. Returns the step to play. */
export function openLesson(childId: string, lesson: number, now = new Date()): TripStop {
  const t = getTrip(childId, "lesson");
  // A finished lesson left on its last stars starts over.
  const finished = !!t && !!getRoadmap(childId).done[lesson] && t.at === t.stops.length - 1 && t.stars[t.at] > 0;
  const live: Trip = t && t.lesson === lesson && t.at < t.stops.length && !finished ? t : startTrip(childId, lessonStops(lesson), now, lesson);
  return live.stops[live.at];
}

export interface WeekProgress {
  week: number;
  done: number;
  check?: Score;
}

export function weekProgress(s: RoadmapState): WeekProgress[] {
  return Array.from({ length: WEEK_COUNT }, (_, i) => {
    const first = firstLessonOf(i + 1);
    let done = 0;
    for (let l = first; l < first + DAYS_PER_WEEK; l++) if (s.done[l]) done++;
    return { week: i + 1, done, check: s.checks[i + 1] };
  });
}

export function useRoadmap(childId: string): RoadmapState {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getRoadmap(childId),
    () => EMPTY_ROADMAP,
  );
}
