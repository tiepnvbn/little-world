import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { alsoDoes } from "./data";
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

  it("never offers a second thing that does the job", () => {
    for (let seed = 0; seed < 200; seed++)
      for (const r of buildRiddleRounds(riddleConfig(6), seeded(seed)))
        expect(r.options.filter((o) => alsoDoes(r.answer, o))).toEqual([]);
  });
});
