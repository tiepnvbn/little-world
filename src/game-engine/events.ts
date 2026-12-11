"use client";

import { readKey, removeKey, writeKey } from "@/services/storage/local-store";
import type { GameEventType } from "./types";

/**
 * Local analytics event queue. Events are appended locally and kept until a
 * sync adapter (Supabase, later) confirms upload. Each event has a client id
 * so retries can be de-duplicated server-side.
 */
export interface TrackedEvent {
  id: string;
  childId: string;
  gameId: string;
  event: GameEventType;
  level?: number;
  durationSeconds?: number;
  detail?: Record<string, unknown>;
  timestamp: string;
}

const KEY = "events";
const MAX_EVENTS = 1000;

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function trackEvent(e: Omit<TrackedEvent, "id" | "timestamp">) {
  const list = readKey<TrackedEvent[]>(KEY, []);
  const next = [...list, { ...e, id: uid(), timestamp: new Date().toISOString() }];
  // Drop oldest events if the queue grows too large while offline.
  writeKey(KEY, next.length > MAX_EVENTS ? next.slice(next.length - MAX_EVENTS) : next);
}

export function pendingEvents(): TrackedEvent[] {
  return readKey<TrackedEvent[]>(KEY, []);
}

/** Remove events that a sync adapter has acknowledged. */
export function acknowledgeEvents(ids: string[]) {
  const done = new Set(ids);
  writeKey(
    KEY,
    pendingEvents().filter((e) => !done.has(e.id)),
  );
}

export function clearEvents() {
  removeKey(KEY);
}
