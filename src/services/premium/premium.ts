"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import CODES from "./codes.json";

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
}

const KEY = "premium";
const LOCKED: PremiumState = { unlocked: false };

export function getPremium(): PremiumState {
  return readKey<PremiumState>(KEY, LOCKED);
}

/** null on the server and before hydration, so a locked screen never flashes. */
export function usePremium(): PremiumState | null {
  return useSyncExternalStore(
    (cb) => subscribeKey(KEY, cb),
    getPremium,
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
