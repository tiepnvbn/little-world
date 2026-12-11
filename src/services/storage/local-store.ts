/**
 * Small typed wrapper around localStorage with an in-memory snapshot cache so
 * it can back `useSyncExternalStore`. All keys are versioned (`lw:v1:*`).
 *
 * This is the only place that touches localStorage. When Supabase sync is
 * added, repositories built on top of this stay the local source of truth and
 * a sync adapter pushes batches upstream (see services/sync).
 */

const PREFIX = "lw:v1:";

type Listener = () => void;

const cache = new Map<string, unknown>();
const listeners = new Map<string, Set<Listener>>();

function hasStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

export function readKey<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value: T = fallback;
  if (hasStorage()) {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      if (raw != null) value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  // Only cache on the client; on the server always return the fallback.
  if (hasStorage()) cache.set(key, value);
  return value;
}

export function writeKey<T>(key: string, value: T): boolean {
  cache.set(key, value);
  let ok = true;
  if (hasStorage()) {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Quota exceeded or private mode: keep the in-memory value.
      ok = false;
    }
  }
  emit(key);
  return ok;
}

export function removeKey(key: string): void {
  cache.delete(key);
  if (hasStorage()) {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  }
  emit(key);
}

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

export function subscribeKey(key: string, listener: Listener): () => void {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(listener);
  return () => set!.delete(listener);
}

if (typeof window !== "undefined") {
  // Keep tabs in sync.
  window.addEventListener("storage", (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    const key = e.key.slice(PREFIX.length);
    cache.delete(key);
    emit(key);
  });
}

/** Test helper. */
export function __resetLocalStoreCache() {
  cache.clear();
}
