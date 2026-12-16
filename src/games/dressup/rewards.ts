"use client";

import { useSyncExternalStore } from "react";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { line, type Line } from "@/voice/lines";
import type { ProgressMap } from "@/game-engine/progress";
import type { HabitLog } from "@/services/parent/habits";

/**
 * Wardrobe items the child earns by playing around the app: each role-play
 * place gives one thing to wear (a helmet from the park, a stethoscope from
 * the doctor's), and doing a habit for real at home gives a cape. This is
 * the thread that ties the places to the child's own character. Earned items
 * are kept per child on this device, so they stay even when the play history
 * that gave them is trimmed.
 */

export interface Reward {
  item: string;
  /** Finishing this game once gives the item. */
  game?: string;
  /** Days with a habit ticked by the parent that give the item. */
  habitDays?: number;
  /** Said when the child taps the item before it is earned. */
  hint: Line;
}

export const HABIT_DAYS_FOR_CAPE = 3;

export const REWARDS: Reward[] = [
  { item: "slippers", game: "home-day", hint: line("Bé chơi Một ngày ở nhà để nhận đôi dép này nhé!", "Play A Day at Home to get these!") },
  { item: "tote-bag", game: "shopping-trip", hint: line("Bé đi siêu thị cùng mẹ để nhận túi vải này nhé!", "Go shopping with Mum to get this!") },
  { item: "bow-tie", game: "school-day", hint: line("Bé chơi Một ngày ở trường để nhận nơ cổ này nhé!", "Play A Day at School to get this!") },
  { item: "helmet", game: "park-day", hint: line("Bé chơi Một ngày ở công viên để nhận mũ bảo hiểm này nhé!", "Play A Day at the Park to get this!") },
  { item: "stethoscope", game: "doctor-visit", hint: line("Bé chơi Đi khám bác sĩ để nhận ống nghe này nhé!", "Play A Visit to the Doctor to get this!") },
  { item: "chef-hat", game: "kitchen", hint: line("Bé nấu ăn trong Bếp của bé để nhận mũ đầu bếp này nhé!", "Cook in My Kitchen to get this!") },
  {
    item: "cape",
    habitDays: HABIT_DAYS_FOR_CAPE,
    hint: line("Bé làm thói quen tốt ở nhà ba ngày, bố mẹ đánh dấu cho bé, là bé có áo choàng này!", "Do a good habit at home on three days, and you get this cape!"),
  },
];

export const REWARD_BY_ITEM = new Map(REWARDS.map((r) => [r.item, r]));
export const isRewardItem = (id: string) => REWARD_BY_ITEM.has(id);

/** Said when a new item is earned. */
export const NEW_ITEM_LINE = line("Bé có đồ mới trong Tủ đồ!", "You got something new for your wardrobe!");

export function rewardLines(): Line[] {
  return [NEW_ITEM_LINE, ...REWARDS.map((r) => r.hint)];
}

export interface Earned {
  items: string[];
  /** Earned items the child has not looked at in the wardrobe yet. */
  fresh: string[];
}

const EMPTY: Earned = { items: [], fresh: [] };
const keyFor = (childId: string) => `wardrobe-earned:${childId}`;

const habitDayCount = (log: HabitLog) => Object.values(log.done).filter((d) => d.length > 0).length;

/** The rewards that play so far gives (pure). */
export function dueRewards(progress: ProgressMap, habits: HabitLog): string[] {
  return REWARDS.filter((r) => (r.game ? (progress[r.game]?.completions ?? 0) > 0 : r.habitDays ? habitDayCount(habits) >= r.habitDays : false)).map((r) => r.item);
}

/** Adds what is due and not yet earned; returns the newly earned items (pure). */
export function withDue(e: Earned, due: string[]): { next: Earned; added: string[] } {
  const added = due.filter((i) => !e.items.includes(i));
  if (!added.length) return { next: e, added };
  return { next: { items: [...e.items, ...added], fresh: [...e.fresh, ...added] }, added };
}

export const getEarned = (childId: string) => readKey<Earned>(keyFor(childId), EMPTY);

/** Gives every item that is due; returns the new ones. */
export function syncRewards(childId: string, progress: ProgressMap, habits: HabitLog): string[] {
  const { next, added } = withDue(getEarned(childId), dueRewards(progress, habits));
  if (added.length) writeKey(keyFor(childId), next);
  return added;
}

/** The child has seen this item in the wardrobe (drops its "new" mark). */
export function markSeen(childId: string, item: string) {
  const e = getEarned(childId);
  if (e.fresh.includes(item)) writeKey(keyFor(childId), { ...e, fresh: e.fresh.filter((i) => i !== item) });
}

export const clearEarned = (childId: string) => removeKey(keyFor(childId));

export function useEarned(childId: string): Earned {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getEarned(childId),
    () => EMPTY,
  );
}

/** Whether the child can wear this item. */
export const canWear = (earned: Earned, id: string) => !isRewardItem(id) || earned.items.includes(id);
