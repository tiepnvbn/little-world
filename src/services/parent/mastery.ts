"use client";

import { useSyncExternalStore } from "react";
import { pendingEvents } from "@/game-engine/events";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { dayKey } from "./activity";

/**
 * "Bé đã biết gì": what the child can actually do, built from right and wrong
 * answers in the skill games, not from minutes played.
 *
 * Every answer in a game that tests one thing (an animal, a colour, a number,
 * an English word...) updates that thing's record. Only the first try of a
 * round counts as right: a child who taps every picture until one is right has
 * not shown they know it. A thing counts as known once the child got it right
 * on the first try three times in a row, on at least two different days.
 */
export type SkillId = "animals" | "colors" | "numbers" | "feelings" | "position" | "letters" | "english" | "safety" | "tracing" | "habits" | "vnletters" | "tones" | "kindness" | "science" | "jobs" | "reading" | "math1";

interface SkillRule {
  id: SkillId;
  /** Games whose answers test this skill. */
  games: string[];
  /** Detail field that names the thing being tested (on a wrong answer, `expected` wins). */
  key: string;
  /** Also count answers from any game whose detail has `mode: "find"` (the find-it lessons). */
  findMode?: boolean;
}

/** Steps of the twelve-week path ask about several skills: the detail's key says which. */
const PATH_CARDS = ["path-review", "path-sound", "path-build", "path-math", "path-check"];

export const SKILL_RULES: SkillRule[] = [
  { id: "animals", games: ["animal-sounds", "shadow"], key: "animal" },
  { id: "colors", games: ["color-matching"], key: "color" },
  { id: "numbers", games: ["counting", "count-20", ...PATH_CARDS], key: "answer" },
  { id: "vnletters", games: ["vn-letters", ...PATH_CARDS], key: "vnletter" },
  { id: "tones", games: ["tone-marks", ...PATH_CARDS], key: "syllable" },
  { id: "reading", games: [...PATH_CARDS], key: "read" },
  { id: "math1", games: [...PATH_CARDS], key: "math" },
  { id: "feelings", games: ["feelings"], key: "feeling" },
  { id: "position", games: ["position"], key: "spot" },
  { id: "letters", games: ["find-letter"], key: "letter" },
  { id: "english", games: ["word-quiz", "blending", "home-day", "school-day", "park-day", "doctor-visit"], key: "word", findMode: true },
  { id: "safety", games: ["safety"], key: "deed" },
  { id: "tracing", games: ["tracing", "path-write"], key: "glyph" },
  { id: "habits", games: ["habits"], key: "habit" },
  { id: "kindness", games: ["kind-choices"], key: "situation" },
  { id: "science", games: ["sink-float"], key: "thing" },
  { id: "jobs", games: ["jobs"], key: "job" },
];

export interface ItemRecord {
  /** First-try right answers, and rounds missed on the first try. */
  r: number;
  w: number;
  /** Distinct days with a first-try right answer, the last three. */
  days: string[];
  /** Last five outcomes, oldest first: "R" right on the first try, "W" missed. */
  last: string;
  /** Day the item became known; cleared if the child misses it twice in a row. */
  knownAt?: string;
}

export interface MasteryState {
  v: 1;
  skills: Partial<Record<SkillId, Record<string, ItemRecord>>>;
  /** Rounds already missed, so the right answer after a miss does not count: "day|game|skill|item". */
  missed: string[];
}

export const EMPTY_MASTERY: MasteryState = { v: 1, skills: {}, missed: [] };

/** Which skill and item an answer tests, if any. */
export function answerTarget(gameId: string, correct: boolean, detail: Record<string, unknown> | undefined): { skill: SkillId; item: string } | null {
  if (!detail) return null;
  const fits = SKILL_RULES.filter((r) => r.games.includes(gameId) || (r.findMode && detail.mode === "find"));
  const rule = fits.find((r) => detail[r.key] != null) ?? (PATH_CARDS.includes(gameId) ? undefined : fits[0]);
  if (!rule) return null;
  const raw = !correct && detail.expected != null ? detail.expected : detail[rule.key];
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  return { skill: rule.id, item: String(raw) };
}

export function isKnown(rec: ItemRecord): boolean {
  return rec.days.length >= 2 && rec.last.endsWith("RRR");
}

/** Applies one answer. Returns the same object when nothing changes. */
export function withAnswer(
  state: MasteryState,
  gameId: string,
  correct: boolean,
  detail: Record<string, unknown> | undefined,
  now: Date,
): MasteryState {
  const target = answerTarget(gameId, correct, detail);
  if (!target) return state;
  const { skill, item } = target;
  const day = dayKey(now);
  // Rounds are keyed by day too, so a round left open when the child stopped playing expires.
  const round = `${day}|${gameId}|${skill}|${item}`;
  const wasMissed = state.missed.includes(round);
  // The right answer after a miss only closes the round.
  if (correct && wasMissed) return { ...state, missed: state.missed.filter((m) => m !== round) };
  // A second wrong tap in the same round is not another miss.
  if (!correct && wasMissed) return state;

  const items = state.skills[skill] ?? {};
  const prev: ItemRecord = items[item] ?? { r: 0, w: 0, days: [], last: "" };
  const rec: ItemRecord = correct
    ? {
        ...prev,
        r: prev.r + 1,
        days: prev.days.includes(day) ? prev.days : [...prev.days, day].slice(-3),
        last: (prev.last + "R").slice(-5),
      }
    : { ...prev, w: prev.w + 1, last: (prev.last + "W").slice(-5) };
  if (!rec.knownAt && isKnown(rec)) rec.knownAt = day;
  if (rec.knownAt && rec.last.endsWith("WW")) delete rec.knownAt;

  return {
    ...state,
    skills: { ...state.skills, [skill]: { ...items, [item]: rec } },
    // Keep the open rounds short: a round is never left open for long.
    missed: correct ? state.missed : [...state.missed, round].slice(-20),
  };
}

export type ItemStatus = "known" | "learning";

export interface SkillSummary {
  skill: SkillId;
  known: string[];
  learning: string[];
  /** Known since this date (inclusive). */
  newlyKnown: string[];
}

/** Per skill: known items, items still being learnt (hardest first), and items known this week. */
export function summarize(state: MasteryState, now: Date): SkillSummary[] {
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 6);
  const since = dayKey(weekAgo);
  return SKILL_RULES.map(({ id }) => {
    const entries = Object.entries(state.skills[id] ?? {});
    const known = entries.filter(([, r]) => r.knownAt).map(([k]) => k);
    const learning = entries
      .filter(([, r]) => !r.knownAt)
      .sort(([, a], [, b]) => b.w - b.r - (a.w - a.r))
      .map(([k]) => k);
    const newlyKnown = entries.filter(([, r]) => r.knownAt && r.knownAt >= since).map(([k]) => k);
    return { skill: id, known, learning, newlyKnown };
  }).filter((s) => s.known.length + s.learning.length > 0);
}

/** Rebuilds the record from answers already in the event queue (for children who played before this existed). */
export function fromEvents(events: { gameId: string; event: string; detail?: Record<string, unknown>; timestamp: string }[]): MasteryState {
  let s = EMPTY_MASTERY;
  for (const e of events) {
    if (e.event !== "answer_correct" && e.event !== "answer_incorrect") continue;
    s = withAnswer(s, e.gameId, e.event === "answer_correct", e.detail, new Date(e.timestamp));
  }
  return s;
}

// --- Storage ----------------------------------------------------------------

const keyFor = (childId: string) => `mastery:${childId}`;

/** Built from the event queue until the first new answer is saved; kept so snapshots stay stable. */
const built = new Map<string, MasteryState>();

export function getMastery(childId: string): MasteryState {
  const saved = readKey<MasteryState | null>(keyFor(childId), null);
  if (saved?.v === 1) return saved;
  if (typeof window === "undefined") return EMPTY_MASTERY;
  // First time: start from the answers this device already queued.
  let b = built.get(childId);
  if (!b) {
    b = fromEvents(pendingEvents().filter((e) => e.childId === childId));
    built.set(childId, b);
  }
  return b;
}

export function recordAnswer(childId: string, gameId: string, correct: boolean, detail: Record<string, unknown> | undefined) {
  const cur = getMastery(childId);
  const next = withAnswer(cur, gameId, correct, detail, new Date());
  if (next !== cur) writeKey(keyFor(childId), next);
}

export const clearMastery = (childId: string) => {
  built.delete(childId);
  writeKey(keyFor(childId), EMPTY_MASTERY);
};

export function useMastery(childId: string): MasteryState {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getMastery(childId),
    () => EMPTY_MASTERY,
  );
}

/** Removes the record entirely (used by tests). */
export const dropMastery = (childId: string) => {
  built.delete(childId);
  removeKey(keyFor(childId));
};
