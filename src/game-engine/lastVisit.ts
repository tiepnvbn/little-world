"use client";

import { useEffect, useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";

/**
 * The last thing the child opened from the home screen: a game id, or "pet",
 * "calm", "together". The home screen marks it "Vừa chơi" so the child can
 * tell it from the rest when they come back.
 */
export interface LastVisit {
  id: string;
  at: number;
}

const KEY = "last-visit";
/** Older than this, the mark is no longer "just played". */
export const RECENT_MS = 6 * 60 * 60 * 1000;

export const getLastVisit = () => readKey<LastVisit | null>(KEY, null);

export function markVisit(id: string, now = Date.now()) {
  writeKey<LastVisit>(KEY, { id, at: now });
}

/** The id to mark as just played, or null (pure). */
export function recentId(v: LastVisit | null, now: number): string | null {
  return v && now - v.at < RECENT_MS ? v.id : null;
}

export function useLastVisit(): LastVisit | null {
  return useSyncExternalStore(
    (cb) => subscribeKey(KEY, cb),
    getLastVisit,
    () => null,
  );
}

/** Marks a page as the last one visited when it opens. */
export function useMarkVisit(id: string) {
  useEffect(() => markVisit(id), [id]);
}
