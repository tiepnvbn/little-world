import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { situationById } from "./data";
import { buildFeelingsRounds, feelingsConfig } from "./logic";

describe("feelings", () => {
  it("builds face and story rounds with the answer among the options", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = feelingsConfig(age);
      const rounds = buildFeelingsRounds(cfg, seeded(age + 11));
      expect(rounds).toHaveLength(cfg.rounds);
      expect(rounds.filter((r) => r.story)).toHaveLength(cfg.stories);
      for (const r of rounds) {
        expect(r.options).toHaveLength(cfg.options);
        expect(new Set(r.options).size).toBe(cfg.options);
        expect(r.options).toContain(r.answer);
        if (r.story) expect(situationById(r.story).feeling).toBe(r.answer);
      }
    }
  });
});
