"use client";

import { useSyncExternalStore } from "react";

/**
 * Progress of the background voice download (the service worker caches every
 * clip of the chosen voice for offline play and reports back as it goes).
 */
export interface VoiceDownload {
  done: number;
  total: number;
  /** The worker finished this pass; done < total means some clips failed (offline). */
  finished: boolean;
}

let state: VoiceDownload | null = null;
const listeners = new Set<() => void>();
let listening = false;

function listen() {
  if (listening || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  listening = true;
  navigator.serviceWorker.addEventListener("message", (e: MessageEvent) => {
    const d = e.data as Partial<VoiceDownload> & { type?: string };
    if (d?.type !== "voice-progress" || typeof d.done !== "number" || typeof d.total !== "number") return;
    state = { done: d.done, total: d.total, finished: !!d.finished };
    listeners.forEach((l) => l());
  });
}

function subscribe(cb: () => void) {
  listen();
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
