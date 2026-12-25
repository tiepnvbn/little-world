import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { SORT_SETS, type SortGroup, type SortItem, type SortSet } from "./data";

export interface SortConfig {
  /** Items to sort in one play, half from each group. */
  items: number;
}

export function sortConfig(age: PlayLevel): SortConfig {
  return { items: age <= 2 ? 4 : age === 3 ? 6 : age <= 5 ? 8 : 10 };
}

export interface SortRound {
  item: string;
  group: string;
}

export interface SortPlay {
  set: string;
  rounds: SortRound[];
}

/** What a round is remembered by: the pair of baskets, then the picture. */
export const sortKeys = (r: SortRound) => [setKey(setOfGroup(r.group)), r.item];
const setKey = (s: SortSet) => `set:${s.id}`;

/** One pair of baskets per play, another one each time. */
export function buildSortRounds(cfg: SortConfig, rng: Rng = Math.random, asked: Asked = [], set: SortSet = deal(SORT_SETS, 1, setKey, asked, rng)[0]): SortRound[] {
  const half = Math.ceil(cfg.items / 2);
  const picks = set.groups.flatMap((g) => deal(g.items, half, (i) => i.id, asked, rng).map((i) => ({ item: i.id, group: g.id })));
  return shuffle(picks, rng).slice(0, cfg.items);
}

export function setOfGroup(groupId: string): SortSet {
  return SORT_SETS.find((s) => s.groups.some((g) => g.id === groupId))!;
}

export function findItem(id: string): { item: SortItem; group: SortGroup } {
  for (const s of SORT_SETS) for (const g of s.groups) {
    const item = g.items.find((i) => i.id === id);
    if (item) return { item, group: g };
  }
  throw new Error(`No sort item ${id}`);
}
