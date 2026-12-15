import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { buildRiddleRounds, riddleConfig } from "./logic";

describe("what is it for", () => {
  it("asks about different things, each with its answer among distinct choices", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = riddleConfig(age);
      const rounds = buildRiddleRounds(cfg, seeded(age + 3));
      expect(rounds).toHaveLength(cfg.rounds);
      expect(new Set(rounds.map((r) => r.answer)).size).toBe(cfg.rounds);
      for (const r of rounds) {
        expect(r.options).toHaveLength(cfg.options);
        expect(new Set(r.options).size).toBe(cfg.options);
        expect(r.options).toContain(r.answer);
      }
    }
  });
});
