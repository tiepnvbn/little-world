"use client";

/**
 * Deletes everything Little World keeps about the child on this device:
 * settings (nickname, age), progress, play time, drawings, the pack unlock,
 * and the parent's recording of the child's name (IndexedDB).
 *
 * Cached app files (sounds, pictures) are not personal data and stay, so the
 * app keeps working offline. Callers should reload the page afterwards so
 * every in-memory copy is dropped.
 */
export const DATA_PREFIX = "lw:v1:";
/** Older keys written outside local-store. */
export const LOOSE_KEYS = ["lw-avatar", "lw-shop-view", "lw-dress-up"] as const;
export const DATA_DB = "little-world";

/** Keys of localStorage that belong to the app. */
export function appKeys(storage: Pick<Storage, "length" | "key">): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && (k.startsWith(DATA_PREFIX) || k.startsWith("lw-dress-up:") || (LOOSE_KEYS as readonly string[]).includes(k))) keys.push(k);
  }
  return keys;
}

export async function wipeAllData(): Promise<void> {
  try {
    for (const k of appKeys(window.localStorage)) window.localStorage.removeItem(k);
  } catch {
    // Storage blocked: nothing was saved either.
  }
  if (typeof indexedDB === "undefined") return;
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DATA_DB);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}
