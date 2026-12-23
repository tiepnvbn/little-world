"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import type { LangMode } from "@/i18n/lang";
import { GAMES, domainGames, isRecommended } from "./registry";
import { PATH_GAME_IDS, PLACES, WORLD_GAME_IDS, isGameFree, type Place } from "./world";
import { todayPick } from "./today";
import type { AgeGroup, DomainId, LessonStep } from "./types";

/**
 * "Chuyến tàu hôm nay": one tap starts a short ride through a few games from
 * different areas (a place lesson, thinking, words, a song or movement break,
 * feelings...), each opening by itself after the one before, and then the
 * ride ends with Gấu Nhỏ saying goodbye. It keeps what makes short videos easy
 * to start (no choosing, always something new next) but it has an end, and
 * every stop teaches something.
 */
export interface TripStop {
  id: string;
  href: string;
}

export interface Trip {
  /** Local date the trip was made for (YYYY-MM-DD). */
  day: string;
  stops: TripStop[];
  /** Index of the stop to play now; `stops.length` once the ride is over. */
  at: number;
  /** Stars won at each stop (0 when the stop had no score). */
  stars: number[];
  /** On the "lesson" lane: which lesson of the twelve-week path this is (1–72). */
  lesson?: number;
}

/**
 * Two rides can be under way side by side: today's train ("trip") and the
 * day's lesson on the way to first grade ("lesson", see services/parent/roadmap.ts),
 * whose stops carry `?lesson=…&step=…` in their address.
 */
export type Lane = "trip" | "lesson";

/** Every ride ends with an episode of "Phim cùng Gấu": the treat at the end of the line. */
export const EPISODE_STOP: TripStop = { id: "episodes", href: "/games/episodes?ep=next" };

/** Games that are not a stop: open-ended corners, the calm story shelf, and the microphone game (a parent turns the mic on). */
const NOT_A_STOP = new Set(["dress-up", "stories", "drawing", "kitchen", "speak", EPISODE_STOP.id]);

/** Stops in a ride for the age: about 15 minutes for a small child. */
export function tripLength(age: AgeGroup): number {
  return age <= 2 ? 4 : age === 3 ? 5 : 6;
}

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Days since 2024-01-01, local time. */
function dayIndex(d: Date): number {
  return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(2024, 0, 1).getTime()) / 86400000);
}

/**
 * Today's ride (pure, the same all day): today's pick first, then one game from
 * each area in turn, a movement or music break in the middle. Five-year-olds
 * (not in English mode) always get a "ready for school" stop.
 */
export function buildTrip(
  d: Date,
  age: AgeGroup,
  open: (p: Place) => boolean,
  pack = PLACES.every(open),
  lang: LangMode = "vi",
): TripStop[] {
  // The last stop is always an episode.
  const n = tripLength(age) - 1;
  const day = dayIndex(d);
  const first = todayPick(d, age, open, pack, lang);
  const firstId = first.kind === "place" ? first.gameId : first.game.id;
  // Story or drawing days start the ride with the place of the week instead.
  const stops: TripStop[] = NOT_A_STOP.has(firstId) ? [] : [{ id: firstId, href: first.href }];
  const used = new Set(stops.map((s) => s.id));

  const corner = GAMES.filter(
    (g) =>
      !WORLD_GAME_IDS.has(g.id) &&
      !NOT_A_STOP.has(g.id) &&
      isRecommended(g, age) &&
      (pack || isGameFree(g.id)) &&
      (lang !== "en" || g.domain !== "school"),
  );
  const rowOf = (id: DomainId) => domainGames(corner, id, age, true);
  const pickFrom = (id: DomainId, k: number) => {
    const row = rowOf(id).filter((g) => !used.has(g.id));
    if (!row.length) return null;
    const g = row[(day + k) % row.length];
    used.add(g.id);
    return { id: g.id, href: `/games/${g.id}` };
  };

  // Learning areas in turn, starting at a different one each day; school first at five.
  const learning: DomainId[] = ["thinking", "language", "feelings", ...(age >= 4 ? (["school"] as DomainId[]) : [])];
  const turn = learning.map((_, i) => learning[(i + day) % learning.length]);
  if (age >= 5 && lang !== "en") turn.sort((a, b) => (a === "school" ? -1 : b === "school" ? 1 : 0));
  const middle = Math.floor(n / 2);
  let k = 0;
  for (let guard = 0; stops.length < n && guard < 4 * n; guard++) {
    if (stops.length === middle) {
      // A break to move or sing, half way.
      const brk = pickFrom(day % 2 ? "movement" : "arts", k) ?? pickFrom(day % 2 ? "arts" : "movement", k);
      if (brk) stops.push(brk);
    }
    if (stops.length >= n) break;
    const s = pickFrom(turn[k % turn.length], Math.floor(k / turn.length));
    k++;
    if (s) stops.push(s);
  }
  return [...stops.slice(0, n), EPISODE_STOP];
}

const keyFor = (childId: string, lane: Lane = "trip") => `${lane}:${childId}`;

export const getTrip = (childId: string, lane: Lane = "trip") => readKey<Trip | null>(keyFor(childId, lane), null);

/** Today's trip as stored, or null when none was started today. */
export function todaysTrip(t: Trip | null, now: Date): Trip | null {
  return t && t.day === dayKey(now) ? t : null;
}

/** Starts (or restarts after a finished ride) today's trip. */
export function startTrip(childId: string, stops: TripStop[], now = new Date(), lesson?: number): Trip {
  const t: Trip = { day: dayKey(now), stops, at: 0, stars: stops.map(() => 0), ...(lesson ? { lesson } : {}) };
  writeKey(keyFor(childId, lesson ? "lesson" : "trip"), t);
  return t;
}

/** The stop being played, if `gameId` is it (find lessons match on their `mode=find` link too). */
export function stopIndex(t: Trip | null, gameId: string, find: boolean): number {
  if (!t || t.at >= t.stops.length) return -1;
  const s = t.stops[t.at];
  if (s.id !== gameId) return -1;
  if (s.href.includes("mode=find") !== find && t.stops.filter((x) => x.id === gameId).length > 1) return -1;
  return t.at;
}

/** The step being played when the address names one of the lesson under way; -1 otherwise. */
export function lessonStopIndex(t: Trip | null, gameId: string, url: LessonStep | null): number {
  return t && url && t.lesson === url.lesson && t.at === url.step && t.stops[t.at]?.id === gameId ? t.at : -1;
}

/** Whether a stop of a lesson is its break: a game of the app between the lesson's own steps (the film at the end is not one). */
export const isBreakStop = (id: string) => !PATH_GAME_IDS.includes(id) && id !== EPISODE_STOP.id;

/** Stars for the current stop (keeps the best). */
export function tripStars(childId: string, at: number, stars: number, lane: Lane = "trip") {
  const t = getTrip(childId, lane);
  if (!t || at < 0 || at >= t.stops.length) return;
  const next = [...t.stars];
  next[at] = Math.max(next[at] ?? 0, stars);
  writeKey(keyFor(childId, lane), { ...t, stars: next });
}

/** Moves on from stop `at`; returns the next stop, or null when the ride is over. */
export function advanceTrip(childId: string, at: number, lane: Lane = "trip"): TripStop | null {
  const t = getTrip(childId, lane);
  if (!t || t.at !== at) return null;
  const moved = { ...t, at: t.at + 1 };
  writeKey(keyFor(childId, lane), moved);
  return moved.stops[moved.at] ?? null;
}

/** The stored trip, re-read when it changes. Null on the server. */
export function useTrip(childId: string, lane: Lane = "trip"): Trip | null {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId, lane), cb),
    () => getTrip(childId, lane),
    () => null,
  );
}

/** Forgets the ride under way (starting over, or jumping to another week). */
export const clearTrip = (childId: string, lane: Lane) => writeKey(keyFor(childId, lane), null);
