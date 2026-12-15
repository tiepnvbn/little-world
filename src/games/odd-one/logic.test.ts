import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { findItem } from "@/games/sorting/logic";
import { buildOddRounds, oddConfig } from "./logic";

describe("odd one out", () => {
  it("puts exactly one picture from another group on each board", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = oddConfig(age);
      const rounds = buildOddRounds(cfg, seeded(age * 7));
      expect(rounds).toHaveLength(cfg.rounds);
      for (const r of rounds) {
        expect(r.items).toHaveLength(cfg.options);
        expect(new Set(r.items).size).toBe(cfg.options);
        expect(r.items).toContain(r.odd);
        const oddGroup = findItem(r.odd).group.id;
        const others = r.items.filter((i) => i !== r.odd).map((i) => findItem(i).group.id);
        expect(new Set(others).size).toBe(1);
        expect(others[0]).not.toBe(oddGroup);
      }
    }
  });
});
