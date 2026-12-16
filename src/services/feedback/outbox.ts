"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import type { FeedbackInput } from "./feedback";

/**
 * Notes wait here until the server takes them, so a parent can write one
 * offline (the app works without a network) and it goes out later by itself.
 * Sent notes are kept briefly so the parent sees "đã gửi".
 */
const OUTBOX = "feedback-outbox";
const SENT = "feedback-sent";
const MAX_QUEUED = 20;
const MAX_SENT = 10;

export interface SentNote {
  id: string;
  kind: FeedbackInput["kind"];
  area: string;
  sentAt: string;
}

export type SendResult = "sent" | "queued";

const readOutbox = () => readKey<FeedbackInput[]>(OUTBOX, []);
const readSent = () => readKey<SentNote[]>(SENT, []);
const EMPTY: never[] = [];

/** Posts one note. true = stored on the server; false = try again later. */
async function post(note: FeedbackInput): Promise<boolean> {
  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    // 400 means the note itself is broken: retrying will not help, drop it.
    return res.ok || res.status === 400;
  } catch {
    return false;
  }
}

function markSent(note: FeedbackInput) {
  const sent: SentNote = { id: note.id, kind: note.kind, area: note.area, sentAt: new Date().toISOString() };
  writeKey(SENT, [sent, ...readSent().filter((s) => s.id !== note.id)].slice(0, MAX_SENT));
  writeKey(
    OUTBOX,
    readOutbox().filter((n) => n.id !== note.id),
  );
}

export async function sendFeedback(note: FeedbackInput): Promise<SendResult> {
  if (await post(note)) {
    markSent(note);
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
      if (!(await post(note))) break;
      markSent(note);
    }
  } finally {
    flushing = false;
  }
}

export function useFeedbackOutbox(): { waiting: FeedbackInput[]; sent: SentNote[] } {
  const waiting = useSyncExternalStore((l) => subscribeKey(OUTBOX, l), readOutbox, () => EMPTY);
  const sent = useSyncExternalStore((l) => subscribeKey(SENT, l), readSent, () => EMPTY);
  return { waiting, sent };
}
