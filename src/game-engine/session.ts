"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";

/**
 * One sitting with the app. A small child stops more happily while they are
 * still enjoying it, and a child who stopped happy wants to come back. So
 * after the parent's session length the app ends the sitting itself, with a
 * calm goodbye from Gấu Nhỏ, instead of playing on until the child is tired
 * and leaves for videos.
 *
 * - Play time adds up while the child plays; a break of `IDLE_GAP` starts a new sitting.
 * - When the time is up the current game may finish, then the bear says goodnight.
 * - After goodnight the bear sleeps for `SLEEP_GAP`; a parent can wake him.
 */
export interface Sitting {
  /** When this sitting started (ms). */
  startedAt: number;
  /** Last time play was recorded (ms). */
  lastAt: number;
  /** Seconds played in this sitting. */
  seconds: number;
  /** When the child said goodnight to the bear (ms). */
  endedAt?: number;
  /** Extra seconds a parent allowed in this sitting. */
  bonus?: number;
}

/** A break this long starts a new sitting. */
export const IDLE_GAP = 30 * 60 * 1000;
/** After goodnight the bear sleeps this long. */
export const SLEEP_GAP = 60 * 60 * 1000;
/** Once time is up, a game still going is stopped after this much more play. */
export const GRACE_SECONDS = 3 * 60;
/** Session lengths a parent can pick, in minutes; 0 = no limit. */
export const SESSION_LIMITS = [0, 10, 15, 20, 30];

export type SittingState = "playing" | "over" | "sleeping";

const keyFor = (childId: string) => `sitting:${childId}`;

const fresh = (now: number): Sitting => ({ startedAt: now, lastAt: now, seconds: 0 });

/** The sitting as of `now`: a long break or the bear waking up starts a new one (pure). */
export function current(s: Sitting | null, now: number): Sitting {
  if (!s) return fresh(now);
  if (s.endedAt != null) return now - s.endedAt >= SLEEP_GAP ? fresh(now) : s;
  return now - s.lastAt >= IDLE_GAP ? fresh(now) : s;
}

/** Adds play time (pure). */
export function withTime(s: Sitting | null, secs: number, now: number): Sitting {
  const c = current(s, now);
  if (c.endedAt != null || secs <= 0) return c;
  return { ...c, lastAt: now, seconds: c.seconds + secs };
}

/** Where the sitting stands for a limit in minutes (pure). */
export function stateOf(s: Sitting | null, limitMin: number, now: number, liveSecs = 0): SittingState {
  const c = current(s, now);
  if (c.endedAt != null) return "sleeping";
  if (!limitMin) return "playing";
  return c.seconds + liveSecs >= limitMin * 60 + (c.bonus ?? 0) ? "over" : "playing";
}

/** Seconds past the limit (0 while there is time left) (pure). */
export function overBy(s: Sitting | null, limitMin: number, now: number, liveSecs = 0): number {
  const c = current(s, now);
  if (!limitMin) return 0;
  return Math.max(0, c.seconds + liveSecs - limitMin * 60 - (c.bonus ?? 0));
}

export const getSitting = (childId: string) => readKey<Sitting | null>(keyFor(childId), null);

export function recordSittingTime(childId: string, secs: number, now = Date.now()) {
  writeKey(keyFor(childId), withTime(getSitting(childId), secs, now));
}

/** The child said goodnight: the bear sleeps. */
export function endSitting(childId: string, now = Date.now()) {
  const c = current(getSitting(childId), now);
  if (c.endedAt == null) writeKey(keyFor(childId), { ...c, endedAt: now });
}

/** Gives `secs` more from now on, over whatever was played (pure). */
export function withMore(s: Sitting | null, limitMin: number, secs: number, now: number): Sitting {
  const c = current(s, now);
  const { endedAt: _ended, ...rest } = c;
  void _ended;
  // Bonus so that the limit lands `secs` after the time played so far.
  const bonus = Math.max(0, rest.seconds - limitMin * 60) + secs;
  return { ...rest, lastAt: now, bonus };
}

export function giveMoreTime(childId: string, limitMin: number, secs: number, now = Date.now()) {
  writeKey(keyFor(childId), withMore(getSitting(childId), limitMin, secs, now));
}

const noop = () => () => {};

/** The sitting, re-read when it changes. Null on the server. */
export function useSitting(childId: string): Sitting | null {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getSitting(childId),
    () => null,
  );
}

/** Ticks once a minute so time-based state (the bear waking up) refreshes on screen. */
export function useMinuteClock(): number {
  return useSyncExternalStore(
    typeof window === "undefined" ? noop : subscribeMinute,
    () => Math.floor(Date.now() / 60000),
    () => 0,
  );
}

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 30000);
  return () => clearInterval(id);
}
