"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { PATH_GAME_IDS } from "./world";
import type { LessonStep } from "./types";

/**
 * A ride: a short row of games played one after another, with an end. The stops of a
 * leg of the journey ("Chặng", see journey.ts) are one, the steps of a first-grade
 * lesson (services/parent/roadmap.ts) another.
 */
export interface TripStop {
  id: string;
  href: string;
  /** The other game the child can pick at this stop. */
  alt?: { id: string; href: string };
}

export interface Trip {
  /** Local date the trip was made for (YYYY-MM-DD). */
  day: string;
  stops: TripStop[];
  /** Index of the stop to play now; `stops.length` once the ride is over. */
  at: number;
  /** Stars won at each stop (0 when it was left before the end). */
  stars: number[];
  /** On the "trip" lane: which leg of the journey this is (1, 2, 3...). */
  leg?: number;
  /** On the "lesson" lane: which lesson of the twelve-week path this is (1–72). */
  lesson?: number;
}

/**
 * Two rides can be under way side by side: the leg of the journey ("trip") and the
 * day's lesson on the way to first grade ("lesson"), whose stops carry
 * `?lesson=…&step=…` in their address.
 */
export type Lane = "trip" | "lesson";

/** Every leg ends with an episode of "Phim cùng Gấu": the treat at the end of the line. */
export const EPISODE_STOP: TripStop = { id: "episodes", href: "/games/episodes?ep=next" };

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const keyFor = (childId: string, lane: Lane = "trip") => `${lane}:${childId}`;

export const getTrip = (childId: string, lane: Lane = "trip") => readKey<Trip | null>(keyFor(childId, lane), null);

/** Starts a ride: a lesson when `lesson` is given, else a leg of the journey. */
export function startTrip(childId: string, stops: TripStop[], now = new Date(), lesson?: number, leg?: number): Trip {
  const t: Trip = { day: dayKey(now), stops, at: 0, stars: stops.map(() => 0), ...(lesson ? { lesson } : {}), ...(leg ? { leg } : {}) };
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

/** The child picked the other game at stop `at`: the two change places. */
export function pickAlt(childId: string, at: number) {
  const t = getTrip(childId);
  const s = t?.stops[at];
  if (!t || !s?.alt) return;
  const stops = [...t.stops];
  stops[at] = { ...s.alt, alt: { id: s.id, href: s.href } };
  writeKey(keyFor(childId), { ...t, stops });
}

/** Puts other stops from the current one on (the games left can no longer be opened, or the child had a birthday). */
export function replaceRest(childId: string, stops: TripStop[]) {
  const t = getTrip(childId);
  if (t) writeKey(keyFor(childId), { ...t, stops, stars: stops.map((_, i) => t.stars[i] ?? 0) });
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
