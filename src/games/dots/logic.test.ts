import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { DOT_SHAPES } from "./shapes";
import { buildDotsRounds, dotLabel, dotsConfig } from "./logic";

describe("connect the dots", () => {
  it("keeps every picture inside the box with at most 10 dots", () => {
    for (const s of DOT_SHAPES) {
      expect(s.dots.length).toBeGreaterThanOrEqual(3);
      expect(s.dots.length).toBeLessThanOrEqual(10);
      for (const [x, y] of s.dots) expect(x >= 4 && x <= 96 && y >= 4 && y <= 96, `${s.id} ${x},${y}`).toBe(true);
    }
  });

  it("picks pictures that fit the age, easiest first", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = dotsConfig(age);
      const rounds = buildDotsRounds(cfg, seeded(age));
      expect(rounds).toHaveLength(cfg.rounds);
      const counts = rounds.map((r) => DOT_SHAPES.find((s) => s.id === r.shape)!.dots.length);
      expect(counts).toEqual([...counts].sort((a, b) => a - b));
      for (const n of counts) expect(n >= cfg.minDots && n <= cfg.maxDots).toBe(true);
      expect(rounds.some((r) => r.letters)).toBe(cfg.letters);
    }
    expect(dotLabel(0, true)).toBe("A");
    expect(dotLabel(9, false)).toBe("10");
  });
});
