import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { deedById } from "./data";
import { buildSafetyRounds, safetyRounds } from "./logic";

describe("safe and kind", () => {
  it("mixes things to do and things not to do, without repeats", () => {
    for (const age of [3, 4, 5] as const) {
      const ids = buildSafetyRounds(safetyRounds(age), seeded(age));
      expect(ids).toHaveLength(safetyRounds(age));
      expect(new Set(ids).size).toBe(ids.length);
      const good = ids.filter((id) => deedById(id).good).length;
      expect(Math.abs(good * 2 - ids.length)).toBeLessThanOrEqual(1);
    }
  });
});
