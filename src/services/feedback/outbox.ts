"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import type { FeedbackInput } from "./feedback";

/**
 * Notes wait here until the server takes them, so a parent can write one
 * offline (the app works without a network) and it goes out later by itself.
 *
 * Sent notes stay on the device with their issue number, so the parent can
 * read them again together with the team's replies (fetched by
 * `refreshReplies`, kept here so they also show offline).
 */
const OUTBOX = "feedback-outbox";
const SENT = "feedback-sent";
const MAX_QUEUED = 20;
const MAX_SENT = 30;
/** How many recent notes to ask the server about. */
const MAX_CHECKED = 20;

export type NoteStatus = "open" | "done" | "closed";

export interface Reply {
  body: string;
  at: string;
}

export interface SentNote {
  id: string;
  kind: FeedbackInput["kind"];
  area: string;
  /** Missing on notes sent before notes were kept. */
  message?: string;
  createdAt?: string;
  sentAt: string;
  /** Issue number on the server; missing when the server did not say. */
  number?: number;
  status?: NoteStatus;
  replies?: Reply[];
  /** How many replies the parent has already seen. */
  seen?: number;
}

export type SendResult = "sent" | "queued";

const readOutbox = () => readKey<FeedbackInput[]>(OUTBOX, []);
const readSent = () => readKey<SentNote[]>(SENT, []);
const EMPTY: never[] = [];

/** Posts one note. ok = stored on the server (or broken beyond retrying); false = try again later. */
async function post(note: FeedbackInput): Promise<{ ok: boolean; number?: number }> {
  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    // 400 means the note itself is broken: retrying will not help, drop it.
    if (res.status === 400) return { ok: true };
    if (!res.ok) return { ok: false };
    const data = (await res.json().catch(() => ({}))) as { number?: number };
    return { ok: true, number: data.number || undefined };
  } catch {
    return { ok: false };
  }
}

function markSent(note: FeedbackInput, number?: number) {
  const sent: SentNote = {
    id: note.id,
    kind: note.kind,
    area: note.area,
    message: note.message,
    createdAt: note.createdAt,
    sentAt: new Date().toISOString(),
    number,
    status: number ? "open" : undefined,
    replies: [],
    seen: 0,
  };
  writeKey(SENT, [sent, ...readSent().filter((s) => s.id !== note.id)].slice(0, MAX_SENT));
  writeKey(
    OUTBOX,
    readOutbox().filter((n) => n.id !== note.id),
  );
}

export async function sendFeedback(note: FeedbackInput): Promise<SendResult> {
  const r = await post(note);
  if (r.ok) {
    markSent(note, r.number);
    return "sent";
  }
  writeKey(OUTBOX, [...readOutbox().filter((n) => n.id !== note.id), note].slice(-MAX_QUEUED));
  return "queued";
}

let flushing = false;
/** Sends whatever is waiting; called on start and when the device comes back online. */
export async function flushFeedback(): Promise<void> {
  if (flushing || typeof navigator === "undefined" || navigator.onLine === false) return;
  flushing = true;
  try {
    for (const note of readOutbox()) {
      const r = await post(note);
      if (!r.ok) break;
      markSent(note, r.number);
    }
  } finally {
    flushing = false;
  }
}

type Threads = Record<string, { status: NoteStatus; replies: Reply[] } | null>;

/** Merges what the server answered into the kept notes. A note the server no longer knows keeps what it had. */
export function mergeThreads(sent: SentNote[], threads: Threads): SentNote[] {
  return sent.map((n) => {
    const t = threads[n.id];
    return t ? { ...n, status: t.status, replies: t.replies } : n;
  });
}

let refreshing = false;
/** Asks the server for the status and replies of recent notes. Quietly does nothing offline. */
export async function refreshReplies(): Promise<void> {
  if (refreshing || typeof navigator === "undefined" || navigator.onLine === false) return;
  const ask = readSent()
    .filter((n) => n.number)
    .slice(0, MAX_CHECKED)
    .map((n) => ({ id: n.id, number: n.number }));
  if (ask.length === 0) return;
  refreshing = true;
  try {
    const res = await fetch("/api/feedback/replies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: ask }),
    });
    if (!res.ok) return;
    const { threads } = (await res.json()) as { threads?: Threads };
    if (threads) writeKey(SENT, mergeThreads(readSent(), threads));
  } catch {
    /* offline or server busy: keep what we had */
  } finally {
    refreshing = false;
  }
}

/** The parent opened the list: every reply so far counts as read. */
export function markRepliesSeen(): void {
  const sent = readSent();
  if (sent.every((n) => (n.seen ?? 0) >= (n.replies?.length ?? 0))) return;
  writeKey(
    SENT,
    sent.map((n) => ({ ...n, seen: n.replies?.length ?? 0 })),
  );
}

export function unreadReplies(sent: SentNote[]): number {
  return sent.reduce((sum, n) => sum + Math.max(0, (n.replies?.length ?? 0) - (n.seen ?? 0)), 0);
}

export function useFeedbackOutbox(): { waiting: FeedbackInput[]; sent: SentNote[] } {
  const waiting = useSyncExternalStore((l) => subscribeKey(OUTBOX, l), readOutbox, () => EMPTY);
  const sent = useSyncExternalStore((l) => subscribeKey(SENT, l), readSent, () => EMPTY);
  return { waiting, sent };
}
