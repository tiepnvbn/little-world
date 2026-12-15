import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { isCount, answerOf, buildCompareRounds, compareConfig, orderOf } from "./logic";

describe("big or small", () => {
  it("builds every kind for the age with a clear answer", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = compareConfig(age);
      const rounds = buildCompareRounds(cfg, seeded(age));
      expect(rounds).toHaveLength(cfg.rounds);
      expect(new Set(rounds.map((r) => r.kind))).toEqual(new Set(cfg.kinds));
      for (const r of rounds) {
        if (isCount(r)) {
          expect(Math.abs(r.counts[0] - r.counts[1])).toBeGreaterThanOrEqual(cfg.minGap);
          expect(Math.max(...r.counts)).toBeLessThanOrEqual(cfg.maxGroup);
          expect(Math.min(...r.counts)).toBeGreaterThanOrEqual(1);
        } else {
          expect(new Set(r.sizes).size).toBe(r.sizes.length);
        }
      }
    }
  });

  it("finds the answer", () => {
    expect(answerOf({ kind: "big", emoji: "🐘", sizes: [0.5, 1, 0.35] })).toBe(1);
    expect(answerOf({ kind: "small", emoji: "🐘", sizes: [0.5, 1, 0.35] })).toBe(2);
    expect(answerOf({ kind: "more", emoji: "🐘", counts: [2, 5] })).toBe(1);
    expect(answerOf({ kind: "fewer", emoji: "🐘", counts: [2, 5] })).toBe(0);
    expect(orderOf([0.5, 1, 0.35])).toEqual([2, 0, 1]);
  });
});
