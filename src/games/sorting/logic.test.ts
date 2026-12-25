import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { SORT_SETS } from "./data";
import { buildSortRounds, findItem, setOfGroup, sortConfig } from "./logic";

describe("sorting game", () => {
  it("uses one set per play, with items from both groups", () => {
    for (const age of AGE_GROUPS) {
      const cfg = sortConfig(age);
      for (const set of SORT_SETS) {
        const rounds = buildSortRounds(cfg, Math.random, [], set);
        expect(rounds).toHaveLength(cfg.items);
        expect(new Set(rounds.map((r) => r.item)).size).toBe(cfg.items);
        for (const r of rounds) {
          expect(setOfGroup(r.group)).toBe(set);
          expect(findItem(r.item).group.id).toBe(r.group);
        }
        expect(new Set(rounds.map((r) => r.group)).size).toBe(2);
      }
    }
  });

  it("has unique item ids", () => {
    const ids = SORT_SETS.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
