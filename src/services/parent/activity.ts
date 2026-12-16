"use client";

import { useSyncExternalStore } from "react";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";

/**
 * What the child did each day, kept on this device only: minutes played (per
 * game), the words and letters they got right, and any extra time a parent
 * gave today. Feeds the parent's weekly report and the daily play limit.
 * Only the last 28 days are kept.
 */
export interface DayActivity {
  seconds: number;
  games: Record<string, number>;
  /** Word ids (see words.ts) answered or tapped, in first-seen order. */
  words: string[];
  /** Letter ids from the alphabet games. */
  letters: string[];
  /** Extra seconds a parent allowed today, on top of the daily limit. */
  bonus?: number;
}

export type ActivityLog = Record<string, DayActivity>;

const KEEP_DAYS = 28;
const EMPTY_LOG: ActivityLog = {};
const keyFor = (childId: string) => `activity:${childId}`;

/** Local calendar day, "2026-12-15". */
export function dayKey(d: Date = new Date()): string {
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const emptyDay = (): DayActivity => ({ seconds: 0, games: {}, words: [], letters: [] });

/** Drops days older than four weeks. */
export function prune(log: ActivityLog, now: Date): ActivityLog {
  const oldest = new Date(now);
  oldest.setDate(oldest.getDate() - (KEEP_DAYS - 1));
  const min = dayKey(oldest);
  return Object.fromEntries(Object.entries(log).filter(([k]) => k >= min));
}

export function withPlayTime(log: ActivityLog, gameId: string, secs: number, now: Date): ActivityLog {
  if (secs <= 0) return log;
  const k = dayKey(now);
  const d = { ...emptyDay(), ...log[k] };
  return prune({ ...log, [k]: { ...d, seconds: d.seconds + secs, games: { ...d.games, [gameId]: (d.games[gameId] ?? 0) + secs } } }, now);
}

/** Records a word or letter from a correct answer's detail ({ word }, { item }, { letter }). */
export function withLearned(log: ActivityLog, detail: Record<string, unknown> | undefined, now: Date): ActivityLog {
  const word = typeof detail?.word === "string" ? detail.word : typeof detail?.item === "string" ? detail.item : null;
  const letter = typeof detail?.letter === "string" ? detail.letter : null;
  if (!word && !letter) return log;
  const k = dayKey(now);
  const d = { ...emptyDay(), ...log[k] };
  if ((word && d.words.includes(word)) || (letter && d.letters.includes(letter))) return log;
  return {
    ...log,
    [k]: { ...d, words: word ? [...d.words, word] : d.words, letters: letter ? [...d.letters, letter] : d.letters },
  };
}

export function withBonus(log: ActivityLog, secs: number, now: Date): ActivityLog {
  const k = dayKey(now);
  const d = { ...emptyDay(), ...log[k] };
  return { ...log, [k]: { ...d, bonus: (d.bonus ?? 0) + secs } };
}

export interface WeekReport {
  /** Last seven days, oldest first. */
  days: { key: string; date: Date; seconds: number }[];
  totalSeconds: number;
  activeDays: number;
  /** Games by time played this week, most first. */
  games: { gameId: string; seconds: number }[];
  /** Word ids met this week, and those never met before this week. */
  words: string[];
  newWords: string[];
  letters: string[];
}

export function weekReport(log: ActivityLog, now: Date): WeekReport {
  const days: WeekReport["days"] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const key = dayKey(date);
    days.push({ key, date, seconds: log[key]?.seconds ?? 0 });
  }
  const inWeek = new Set(days.map((d) => d.key));
  const games = new Map<string, number>();
  const words: string[] = [];
  const letters: string[] = [];
  const before = new Set<string>();
  for (const [k, d] of Object.entries(log).sort(([a], [b]) => a.localeCompare(b))) {
    if (!inWeek.has(k)) {
      if (k < days[0].key) d.words.forEach((w) => before.add(w));
      continue;
    }
    for (const [g, s] of Object.entries(d.games)) games.set(g, (games.get(g) ?? 0) + s);
    for (const w of d.words) if (!words.includes(w)) words.push(w);
    for (const l of d.letters) if (!letters.includes(l)) letters.push(l);
  }
  return {
    days,
    totalSeconds: days.reduce((n, d) => n + d.seconds, 0),
    activeDays: days.filter((d) => d.seconds >= 60).length,
    games: [...games].map(([gameId, seconds]) => ({ gameId, seconds })).sort((a, b) => b.seconds - a.seconds),
    words,
    newWords: words.filter((w) => !before.has(w)),
    letters,
  };
}

/** Seconds left today under a limit in minutes (0 = no limit → Infinity). */
export function secondsLeft(log: ActivityLog, limitMinutes: number, now: Date): number {
  if (!limitMinutes) return Infinity;
  const d = log[dayKey(now)];
  return limitMinutes * 60 + (d?.bonus ?? 0) - (d?.seconds ?? 0);
}

// --- Storage ----------------------------------------------------------------

export function getActivity(childId: string): ActivityLog {
  return readKey<ActivityLog>(keyFor(childId), EMPTY_LOG);
}

function update(childId: string, fn: (log: ActivityLog, now: Date) => ActivityLog) {
  const cur = getActivity(childId);
  const next = fn(cur, new Date());
  if (next !== cur) writeKey(keyFor(childId), next);
}

export const recordPlayTime = (childId: string, gameId: string, secs: number) =>
  update(childId, (log, now) => withPlayTime(log, gameId, secs, now));
export const recordLearned = (childId: string, detail: Record<string, unknown> | undefined) =>
  update(childId, (log, now) => withLearned(log, detail, now));
export const giveBonus = (childId: string, secs: number) => update(childId, (log, now) => withBonus(log, secs, now));
export const clearActivity = (childId: string) => removeKey(keyFor(childId));

export function useActivity(childId: string): ActivityLog {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getActivity(childId),
    () => EMPTY_LOG,
  );
}

/** Word ids met in the last `days` days, most recent first. */
export function recentWords(log: ActivityLog, days: number, now: Date): string[] {
  const out: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    for (const w of [...(log[dayKey(d)]?.words ?? [])].reverse()) if (!out.includes(w)) out.push(w);
  }
  return out;
}
