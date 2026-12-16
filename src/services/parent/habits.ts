"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { dayKey } from "./activity";

/**
 * Habits at home: the habit a parent picked for this week, and the days the
 * child did a habit for real (ticked by the parent). Kept on this device.
 */
export interface HabitLog {
  focus?: string;
  /** Day → habit ids done for real that day. Only the last 28 days are kept. */
  done: Record<string, string[]>;
}

const EMPTY: HabitLog = { done: {} };
const keyFor = (childId: string) => `habits:${childId}`;

export function withFocus(log: HabitLog, focus: string | undefined): HabitLog {
  return { ...log, focus };
}

/** Ticks or unticks a habit on a day, dropping days older than four weeks. */
export function withDone(log: HabitLog, habit: string, day: string, now: Date): HabitLog {
  const list = log.done[day] ?? [];
  const next = list.includes(habit) ? list.filter((h) => h !== habit) : [...list, habit];
  const oldest = new Date(now);
  oldest.setDate(oldest.getDate() - 27);
  const min = dayKey(oldest);
  const done = Object.fromEntries(Object.entries({ ...log.done, [day]: next }).filter(([k, v]) => k >= min && v.length));
  return { ...log, done };
}

/** The last seven days, oldest first, with whether `habit` was done. */
export function habitWeek(log: HabitLog, habit: string, now: Date): { key: string; date: Date; done: boolean }[] {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const key = dayKey(date);
    out.push({ key, date, done: !!log.done[key]?.includes(habit) });
  }
  return out;
}

export const getHabitLog = (childId: string) => readKey<HabitLog>(keyFor(childId), EMPTY);
export const setHabitFocus = (childId: string, focus: string | undefined) => writeKey(keyFor(childId), withFocus(getHabitLog(childId), focus));
export const toggleHabitDone = (childId: string, habit: string, day: string) =>
  writeKey(keyFor(childId), withDone(getHabitLog(childId), habit, day, new Date()));

export function useHabitLog(childId: string): HabitLog {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getHabitLog(childId),
    () => EMPTY,
  );
}
