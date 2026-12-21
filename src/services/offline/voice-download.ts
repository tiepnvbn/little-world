"use client";

import { useSyncExternalStore } from "react";

/**
 * Background download of the chosen voice for offline play.
 *
 * Voice clips always play straight from the network when they are not on the
 * device yet (the service worker falls through to the network), so a child can
 * play right away. This download only makes them work without a network later.
 *
 * It runs from the page, a few clips at a time, rather than inside the service
 * worker: iPhone browsers (Safari, Edge and every other iOS browser use WebKit)
 * stop a long-running service worker task after a short while, which left the
 * progress stuck at "downloading" forever. From the page it simply carries on
 * while the app is open and resumes where it stopped next time.
 */
export interface VoiceDownload {
  done: number;
  total: number;
  /** This pass ended; done < total means some clips failed (offline). */
  finished: boolean;
  /** Held back on mobile data until Wi-Fi (see `onMobileData`). */
  waitingWifi?: boolean;
}

/** About how big one clip is (24 kHz, 40 kbps, a few seconds). */
const CLIP_BYTES = 14_000;
/** Rough size in MB of `clips` clips, for parents. */
export const clipsMB = (clips: number) => Math.max(1, Math.round((clips * CLIP_BYTES) / 1_000_000));

interface NetworkInfo extends EventTarget {
  type?: string;
  saveData?: boolean;
}
/** The browser's network details, where it gives them (Chrome on Android; not iPhones). */
export const network = (): NetworkInfo | undefined =>
  typeof navigator === "undefined" ? undefined : (navigator as Navigator & { connection?: NetworkInfo }).connection;
/** On mobile data, or the phone asked to save data. Unknown counts as not. */
export function onMobileData(): boolean {
  const c = network();
  return !!c && (c.type === "cellular" || c.saveData === true);
}

/** Same cache the service worker reads voice clips from. */
export const VOICE_CACHE = "lw-voice";
/** Tells the service worker not to store the clip itself: the page does. */
export const WARM_HEADER = "X-LW-Warm";
/** Few at a time, so clips the child is waiting for are not stuck behind the download. */
const PARALLEL = 3;

let state: VoiceDownload | null = null;
const listeners = new Set<() => void>();
let run = 0;

function set(next: VoiceDownload | null) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useVoiceDownload(): VoiceDownload | null {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => null,
  );
}

/** 0–100, rounded down so it only says 100 when everything is there. */
export function percent(d: VoiceDownload): number {
  return d.total === 0 ? 100 : Math.floor((d.done / d.total) * 100);
}

/** Stop the current download (a newer one replaces it). */
export function stopVoiceDownload() {
  run++;
}

/**
 * Download `urls` into the voice cache and drop cached clips not in `keep`
 * (old phrases or a voice no longer used). A new call replaces a running one.
 * On mobile data it waits for Wi-Fi unless `onData`.
 */
export async function downloadVoice(urls: string[], keep: string[], { onData = false }: { onData?: boolean } = {}): Promise<void> {
  if (typeof caches === "undefined") return;
  const me = ++run;
  const alive = () => me === run;
  let cache: Cache;
  try {
    cache = await caches.open(VOICE_CACHE);
    const keepSet = new Set(keep);
    const keys = await cache.keys();
    const have = new Set<string>();
    for (const req of keys) {
      const path = new URL(req.url).pathname;
      if (keepSet.has(path)) have.add(path);
      else await cache.delete(req);
    }
    if (!alive()) return;
    const missing = urls.filter((u) => !have.has(u));
    const total = urls.length;
    let done = total - missing.length;
    if (missing.length > 0 && !onData && onMobileData()) {
      set({ done, total, finished: true, waitingWifi: true });
      return;
    }
    set({ done, total, finished: missing.length === 0 });
    if (missing.length === 0) return;

    let i = 0;
    let lastReport = 0;
    const worker = async () => {
      while (alive() && i < missing.length) {
        const u = missing[i++];
        try {
          const res = await fetch(u, { headers: { [WARM_HEADER]: "1" } });
          if (!res.ok) throw new Error(String(res.status));
          await cache.put(u, res);
          done++;
        } catch {
          // Offline: no point trying the rest now; the next start (or "online") resumes.
          if (typeof navigator !== "undefined" && navigator.onLine === false) i = missing.length;
        }
        if (alive() && Date.now() - lastReport > 400) {
          lastReport = Date.now();
          set({ done, total, finished: false });
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    if (alive()) set({ done, total, finished: true });
  } catch {
    // Storage full or blocked (private browsing): clips still play from the network.
    if (alive()) set(null);
  }
}
