"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * A parent's recording of the child's name, kept on this device only
 * (IndexedDB, since audio is too big for localStorage). The recording is tied
 * to the nickname it was made for, so renaming the child falls back to the
 * built-in voice until a new one is recorded.
 */
export interface NameRecording {
  /** Lower-cased nickname the recording says. */
  name: string;
  blob: Blob;
}

const DB = "little-world";
const STORE = "name-recordings";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

const cache = new Map<string, NameRecording | null>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function loadNameRecording(childId: string): Promise<NameRecording | null> {
  if (cache.has(childId)) return cache.get(childId)!;
  let rec: NameRecording | null = null;
  try {
    rec = ((await tx("readonly", (s) => s.get(childId))) as NameRecording | undefined) ?? null;
  } catch {
    rec = null;
  }
  cache.set(childId, rec);
  emit();
  return rec;
}

export async function saveNameRecording(childId: string, rec: NameRecording) {
  cache.set(childId, rec);
  emit();
  await tx("readwrite", (s) => s.put(rec, childId)).catch(() => {});
}

export async function deleteNameRecording(childId: string) {
  cache.set(childId, null);
  emit();
  await tx("readwrite", (s) => s.delete(childId)).catch(() => {});
}

/** The saved recording for this child (null while loading or if none). */
export function useNameRecording(childId: string): NameRecording | null {
  useEffect(() => {
    if (typeof indexedDB !== "undefined") void loadNameRecording(childId);
  }, [childId]);
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cache.get(childId) ?? null,
    () => null,
  );
}
