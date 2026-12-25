import { readKey, removeKey, writeKey } from "@/services/storage/local-store";
import type { Asked } from "./deck";

/** Which questions this child was asked in each game, on this device only. See deck.ts. */
type AskedMap = Record<string, string[]>;

/** Enough for the biggest game (every English word). */
const KEEP = 300;
const EMPTY: AskedMap = {};
const keyFor = (childId: string) => `asked:${childId}`;

/** Moves the keys to the end: the latest question is last, and each key is listed once. */
export function withAsked(asked: Asked, keys: Asked): string[] {
  const now = [...new Set(keys)];
  return [...asked.filter((k) => !now.includes(k)), ...now].slice(-KEEP);
}

export function getAsked(childId: string, gameId: string): Asked {
  return readKey<AskedMap>(keyFor(childId), EMPTY)[gameId] ?? [];
}

export function markAsked(childId: string, gameId: string, keys: Asked) {
  if (!keys.length) return;
  const all = readKey<AskedMap>(keyFor(childId), EMPTY);
  writeKey<AskedMap>(keyFor(childId), { ...all, [gameId]: withAsked(all[gameId] ?? [], keys) });
}

export function resetAsked(childId: string) {
  removeKey(keyFor(childId));
}
