"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import CODES from "./codes.json";
import { PACK_LOCK_ON } from "./lock";

/**
 * The "world" pack (every place on the map, a new place each month).
 *
 * Until payments exist, a family unlocks it with an activation code, e.g. one
 * given to a kindergarten, a teacher or a family in need. Codes are checked on
 * the device against SHA-256 hashes, so the app keeps working offline. This
 * is a light lock for a free-first app, not DRM: with parent accounts the
 * purchase moves to the server (Supabase) and this stays as the offline cache.
 */
export interface PremiumState {
  unlocked: boolean;
  /** How it was unlocked, e.g. "code". */
  via?: string;
  /** First 8 hex characters of the code's hash, to tell codes apart later. */
  codeId?: string;
  at?: string;
  /** While the free trial runs ("trial"): whole days left, 1–7. */
  trialDaysLeft?: number;
}

const KEY = "premium";
const TRIAL_KEY = "trial";
const LOCKED: PremiumState = { unlocked: false };
const OPEN: PremiumState = { unlocked: true, via: "open" };

/** Every family gets the full pack free for a week from the first day they open the app. */
export const TRIAL_DAYS = 7;

interface Trial {
  start: string;
}

/** Whole days of trial left on `now`: 7 on the first day, 0 once it is over. */
export function trialDaysLeft(trial: Trial | null, now: Date): number {
  if (!trial) return 0;
  const start = new Date(trial.start);
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  const used = day(now) - day(start);
  return used < 0 ? 0 : Math.max(0, TRIAL_DAYS - used);
}

/** Starts the free week on this device, once. Waits while the lock is off, so nobody uses up their week now. */
export function startTrial(now = new Date(), lockOn = PACK_LOCK_ON) {
  if (!lockOn) return;
  if (!readKey<Trial | null>(TRIAL_KEY, null)) writeKey<Trial>(TRIAL_KEY, { start: now.toISOString() });
}

// Snapshots must be stable for useSyncExternalStore: reuse the last one while nothing changed.
let last: { p: PremiumState; t: Trial | null; left: number; out: PremiumState } | null = null;

/** The pack as unlocked by a code, or open while the free week runs or the lock is off. */
export function getPremium(lockOn = PACK_LOCK_ON): PremiumState {
  if (!lockOn) return OPEN;
  const p = readKey<PremiumState>(KEY, LOCKED);
  const t = readKey<Trial | null>(TRIAL_KEY, null);
  const left = p.unlocked ? 0 : trialDaysLeft(t, new Date());
  if (last && last.p === p && last.t === t && last.left === left) return last.out;
  const out: PremiumState = left > 0 ? { unlocked: true, via: "trial", trialDaysLeft: left } : p;
  last = { p, t, left, out };
  return out;
}

/** null on the server and before hydration, so a locked screen never flashes. */
export function usePremium(): PremiumState | null {
  return useSyncExternalStore(
    (cb) => {
      const a = subscribeKey(KEY, cb);
      const b = subscribeKey(TRIAL_KEY, cb);
      return () => {
        a();
        b();
      };
    },
    () => getPremium(),
    () => null,
  );
}

/** Upper case, letters and digits only: "lw-ab12 cd34" → "LWAB12CD34". */
export function normalizeCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function hashCode(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(normalizeCode(code));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Checks a code and unlocks the pack on this device. */
export async function redeemCode(code: string, hashes: readonly string[] = CODES.hashes): Promise<boolean> {
  if (normalizeCode(code).length < 8) return false;
  const h = await hashCode(code);
  if (!hashes.includes(h)) return false;
  writeKey<PremiumState>(KEY, { unlocked: true, via: "code", codeId: h.slice(0, 8), at: new Date().toISOString() });
  return true;
}
