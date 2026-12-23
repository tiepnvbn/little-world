"use client";

import { useSyncExternalStore } from "react";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { dayKey } from "@/services/parent/activity";

/**
 * Reasons to come back that are about someone, not a lesson: a pet that
 * waits for the child, grows up as the child looks after it and misses them
 * when they are away; a small gift each day; and things to do with Mum or
 * Dad. Nothing here ever punishes: a missed day only makes the pet happier
 * to see the child, it never gets sick or runs away, and gifts never "break
 * a streak".
 *
 * Learning feeds the pet: each finished game gives a treat.
 */

export type PetKind = "dog" | "cat" | "chick";

export interface Companion {
  pet: PetKind | null;
  /** Treats to feed the pet with. */
  treats: number;
  /** Days on which the child fed the pet; grows it up. */
  careDays: number;
  lastCareDay: string | null;
  /** What the child did for the pet today. */
  today: { day: string; fed: number; bathed: boolean; played: boolean };
  /** Last day the child opened the pet's page. */
  lastVisit: string | null;
  /** Days the daily gift was opened (last 14). */
  giftDays: string[];
  /** Gift stickers collected, in order. */
  gifts: string[];
  /** Ids of real-world challenges done with a parent, in order (repeats kept once). */
  together: string[];
  /** Times any challenge was done. */
  togetherCount: number;
  /** Goodnight stickers: days the child said goodnight to the bear. */
  goodnights: number;
}

export const MAX_TREATS = 9;
/** Treats a day's meal takes to be full. */
export const MEALS_A_DAY = 3;
export const TREATS = { game: 1, gift: 3, together: 2, goodnight: 1 } as const;
/** Care days at which the pet grows: baby, little, big, grown up. */
export const GROW_AT = [0, 3, 7, 14];

const EMPTY: Companion = {
  pet: null,
  treats: 3,
  careDays: 0,
  lastCareDay: null,
  today: { day: "", fed: 0, bathed: false, played: false },
  lastVisit: null,
  giftDays: [],
  gifts: [],
  together: [],
  togetherCount: 0,
  goodnights: 0,
};

/** Gift stickers (Unicode 11 or older so every tablet shows them). */
export const GIFT_STICKERS = [
  "🦄", "🐳", "🦋", "🌈", "🍭", "🚀", "🎈", "🌻", "🐙", "🦖", "🍉", "🎠", "🧁", "🐞",
  "🌟", "🦊", "🐧", "🍓", "🚂", "🐢", "🦒", "🌵", "🐠", "🍩", "🎡", "🦀", "🍦", "🐝",
];

export const PETS: Record<PetKind, { stages: string[]; sound: string; food: string; vi: string; en: string }> = {
  dog: { stages: ["🐶", "🐶", "🐕", "🐕"], sound: "/sounds/animals/dog.mp3", food: "🦴", vi: "Cún", en: "Puppy" },
  cat: { stages: ["🐱", "🐱", "🐈", "🐈"], sound: "/sounds/animals/cat.mp3", food: "🐟", vi: "Mèo", en: "Kitty" },
  chick: { stages: ["🐣", "🐥", "🐤", "🐔"], sound: "/sounds/animals/chick.mp3", food: "🌽", vi: "Gà con", en: "Chick" },
};
/** What the pet wears as it grows (nothing as a baby). */
export const GROW_WEAR = ["", "🎀", "🧣", "👑"];
/** Size of the pet at each stage, as a share of the full size. */
export const GROW_SIZE = [0.55, 0.7, 0.85, 1];

const keyFor = (childId: string) => `companion:${childId}`;

let memo: { raw: unknown; value: Companion } | null = null;
/** Saved state over the defaults (older or partial saves), the same object while unchanged. */
export function getCompanion(childId: string): Companion {
  const raw = readKey<Partial<Companion> | null>(keyFor(childId), null);
  if (!memo || memo.raw !== raw) memo = { raw, value: { ...EMPTY, ...(raw ?? {}), today: { ...EMPTY.today, ...(raw?.today ?? {}) } } };
  return memo.value;
}
const save = (childId: string, c: Companion) => writeKey(keyFor(childId), c);

export function useCompanion(childId: string): Companion {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getCompanion(childId),
    () => EMPTY,
  );
}

const noop = () => () => {};
/** Today's date key, only on the device (the server's clock and time zone differ); null on the server. */
export const useDay = () => useSyncExternalStore(noop, () => dayKey(), () => null);

export function resetCompanion(childId: string) {
  removeKey(keyFor(childId));
}

// --- Pure rules -------------------------------------------------------------

export function growStage(careDays: number): number {
  let s = 0;
  GROW_AT.forEach((d, i) => careDays >= d && (s = i));
  return s;
}

/** Care days left until the next stage, or null when grown up. */
export function daysToGrow(careDays: number): number | null {
  const next = GROW_AT.find((d) => d > careDays);
  return next == null ? null : next - careDays;
}

/** Today's needs, reset each day. */
export function todayOf(c: Companion, day: string) {
  return c.today.day === day ? c.today : { day, fed: 0, bathed: false, played: false };
}

export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = a.split("-").map(Number);
  const [yb, mb, db] = b.split("-").map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

/** The pet missed the child: they were away a day or more since the last visit. */
export function missedChild(c: Companion, day: string): boolean {
  return !!c.pet && c.lastVisit != null && daysBetween(c.lastVisit, day) >= 2;
}

export const withTreats = (c: Companion, n: number): Companion => ({ ...c, treats: Math.min(MAX_TREATS, c.treats + n) });

/** Feeds one treat, if there is one and the pet is still hungry today. */
export function withFeed(c: Companion, day: string): { next: Companion; ok: boolean; grew: boolean } {
  const t = todayOf(c, day);
  if (c.treats <= 0 || t.fed >= MEALS_A_DAY) return { next: c, ok: false, grew: false };
  const firstToday = c.lastCareDay !== day;
  const careDays = c.careDays + (firstToday ? 1 : 0);
  const next = { ...c, treats: c.treats - 1, today: { ...t, fed: t.fed + 1 }, careDays, lastCareDay: day };
  return { next, ok: true, grew: growStage(careDays) > growStage(c.careDays) };
}

/** Gift sticker for a day: the next one not collected yet, else one picked by the date (pure). */
export function giftFor(c: Companion, day: string): string {
  const left = GIFT_STICKERS.filter((s) => !c.gifts.includes(s));
  const pool = left.length ? left : GIFT_STICKERS;
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

export const giftOpened = (c: Companion, day: string) => c.giftDays.includes(day);

export function withGift(c: Companion, day: string): { next: Companion; sticker: string | null } {
  if (giftOpened(c, day)) return { next: c, sticker: null };
  const sticker = giftFor(c, day);
  const gifts = c.gifts.includes(sticker) ? c.gifts : [...c.gifts, sticker];
  return { next: withTreats({ ...c, gifts, giftDays: [...c.giftDays, day].slice(-14) }, TREATS.gift), sticker };
}

/** The last 7 days, oldest first, and whether each day's gift was opened. */
export function giftWeek(c: Companion, now: Date): { day: string; opened: boolean; today: boolean }[] {
  const today = dayKey(now);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    return { day: k, opened: c.giftDays.includes(k), today: k === today };
  });
}

// --- Actions ----------------------------------------------------------------

function update(childId: string, fn: (c: Companion) => Companion) {
  save(childId, fn(getCompanion(childId)));
}

export const choosePet = (childId: string, pet: PetKind) => update(childId, (c) => ({ ...c, pet }));

/** A finished game gives a treat for the pet. */
export const treatForGame = (childId: string) => update(childId, (c) => withTreats(c, TREATS.game));

export function feedPet(childId: string, day = dayKey()) {
  const r = withFeed(getCompanion(childId), day);
  if (r.ok) save(childId, r.next);
  return r;
}

export function careFor(childId: string, what: "bathed" | "played", day = dayKey()) {
  update(childId, (c) => ({ ...c, today: { ...todayOf(c, day), [what]: true } }));
}

/** Marks today's visit; returns whether the pet had missed the child. */
export function visitPet(childId: string, day = dayKey()): boolean {
  const c = getCompanion(childId);
  const missed = missedChild(c, day);
  if (c.lastVisit !== day) save(childId, { ...c, lastVisit: day });
  return missed;
}

export function openGift(childId: string, day = dayKey()): string | null {
  const r = withGift(getCompanion(childId), day);
  if (r.sticker) save(childId, r.next);
  return r.sticker;
}

/** The gift at the end of a leg of the journey: a new sticker and food for the pet, on top of the daily gift. */
export function openLegGift(childId: string, leg: number): string {
  const c = getCompanion(childId);
  const sticker = giftFor(c, `leg-${leg}`);
  save(childId, withTreats({ ...c, gifts: c.gifts.includes(sticker) ? c.gifts : [...c.gifts, sticker] }, TREATS.gift));
  return sticker;
}

export function finishTogether(childId: string, id: string) {
  update(childId, (c) =>
    withTreats({ ...c, together: c.together.includes(id) ? c.together : [...c.together, id], togetherCount: c.togetherCount + 1 }, TREATS.together),
  );
}

export const sayGoodnight = (childId: string) => update(childId, (c) => withTreats({ ...c, goodnights: c.goodnights + 1 }, TREATS.goodnight));
