import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { UNITS, buildPatternRounds, patternConfig } from "./logic";

describe("pattern game", () => {
  it("asks for the picture that continues the pattern", () => {
    for (const age of AGE_GROUPS) {
      const cfg = patternConfig(age);
      const rounds = buildPatternRounds(cfg);
      expect(rounds).toHaveLength(cfg.rounds);
      rounds.forEach((r, i) => {
        const unit = UNITS[cfg.units[i % cfg.units.length]];
        // The answer is what the unit puts next, and the unit repeats through what is shown.
        expect(r.answer).toBe(r.shown[r.shown.length - unit.length]);
        for (let k = unit.length; k < r.shown.length; k++) expect(r.shown[k]).toBe(r.shown[k - unit.length]);
        expect(r.options).toContain(r.answer);
        expect(new Set(r.options).size).toBe(r.options.length);
        expect(r.options).toHaveLength(cfg.options);
      });
    }
  });
});
