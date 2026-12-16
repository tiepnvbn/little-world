"use client";

import { useSyncExternalStore } from "react";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";

export interface GameProgress {
  plays: number;
  completions: number;
  /** Seconds of actual (unpaused) play. */
  activeSeconds: number;
  bestStars: number;
  /** Stars of the latest finished play (1–3). */
  lastStars?: number;
  lastPlayedAt?: string;
  /** Difficulty step and latest stars, see adaptive.ts. */
  ageStep?: number;
  recentStars?: number[];
  /** Stages cleared in this game (see stages.ts); each gave a sticker. */
  stagesCleared?: number;
  /** In-progress state for resume. Shape is owned by each game. */
  savedState?: unknown;
}

export type ProgressMap = Record<string, GameProgress>;

const KEY = "progress";
const EMPTY: ProgressMap = {};

export const emptyProgress = (): GameProgress => ({
  plays: 0,
  completions: 0,
  activeSeconds: 0,
  bestStars: 0,
});

/** Key per child so multiple profiles can share a device later. */
function keyFor(childId: string) {
  return `${KEY}:${childId}`;
}

export function getProgress(childId: string): ProgressMap {
  return readKey<ProgressMap>(keyFor(childId), EMPTY);
}

export function updateGameProgress(
  childId: string,
  gameId: string,
  fn: (p: GameProgress) => GameProgress,
) {
  const all = getProgress(childId);
  const next = fn({ ...emptyProgress(), ...all[gameId] });
  writeKey<ProgressMap>(keyFor(childId), { ...all, [gameId]: next });
}

export function resetProgress(childId: string) {
  removeKey(keyFor(childId));
}

export function useProgress(childId: string): ProgressMap {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getProgress(childId),
    () => EMPTY,
  );
}
