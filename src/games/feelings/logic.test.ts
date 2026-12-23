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

  it("never offers a second feeling that fits the story", () => {
    for (const age of [4, 5, 6] as const)
      for (let seed = 0; seed < 100; seed++)
        for (const r of buildFeelingsRounds(feelingsConfig(age), seeded(seed))) {
          expect(r.options.length).toBeGreaterThanOrEqual(3);
          if (r.story) for (const f of situationById(r.story).alsoFits ?? []) expect(r.options).not.toContain(f);
        }
  });
});
