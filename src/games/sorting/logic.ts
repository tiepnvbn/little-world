import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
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

export function buildSortRounds(cfg: SortConfig, rng: Rng = Math.random, set: SortSet = SORT_SETS[Math.floor(rng() * SORT_SETS.length)]): SortRound[] {
  const half = Math.ceil(cfg.items / 2);
  const picks = set.groups.flatMap((g) => sample(g.items, half, rng).map((i) => ({ item: i.id, group: g.id })));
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
