import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { GLYPHS } from "./glyphs";
import { advance, buildTraceRounds, canStart, strokeDone, traceConfig } from "./logic";

describe("tracing glyphs", () => {
  it("has all digits and letters as unbroken strokes inside the box", () => {
    expect(GLYPHS.map((g) => g.id).join("")).toBe("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    for (const g of GLYPHS) {
      expect(g.strokes.length).toBeGreaterThan(0);
      for (const s of g.strokes) {
        expect(s.length, g.id).toBeGreaterThan(5);
        for (let i = 0; i < s.length; i++) {
          const [x, y] = s[i];
          expect(x >= 10 && x <= 90 && y >= 5 && y <= 115, `${g.id} ${x},${y}`).toBe(true);
          if (i) expect(Math.hypot(x - s[i - 1][0], y - s[i - 1][1]), g.id).toBeLessThan(3);
        }
      }
    }
  });
});

describe("tracing logic", () => {
  it("builds rounds from the age pool without repeats", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = traceConfig(age);
      const rounds = buildTraceRounds(cfg, seeded(age));
      expect(rounds).toHaveLength(cfg.rounds);
      expect(new Set(rounds).size).toBe(rounds.length);
      for (const id of rounds) expect(cfg.pool).toContain(id);
    }
  });

  it("follows the finger forward along a stroke but never jumps or goes back", () => {
    const s = GLYPHS.find((g) => g.id === "O")!.strokes[0];
    expect(canStart(s, 0, s[0][0] + 5, s[0][1], 12)).toBe(true);
    expect(canStart(s, 0, 50, 60, 12)).toBe(false);
    // Walk the whole loop point by point.
    let at = 0;
    for (const [x, y] of s) at = advance(s, at, x, y, 12);
    expect(strokeDone(s, at)).toBe(true);
    // Touching the end straight away (it meets the start) only moves a little.
    expect(advance(s, 0, s[s.length - 1][0], s[s.length - 1][1], 12)).toBeLessThan(10);
    // Off the line: no progress.
    expect(advance(s, 20, 50, 60, 12)).toBe(20);
  });
});
