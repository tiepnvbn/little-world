import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { bearConfig, buildBearRounds } from "./logic";

describe("bear says", () => {
  it("gives different moves and Bunny tricks only to 5-year-olds, never first", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = bearConfig(age);
      const rounds = buildBearRounds(cfg, seeded(age));
      expect(rounds).toHaveLength(cfg.rounds);
      expect(new Set(rounds.map((r) => r.move)).size).toBe(cfg.rounds);
      expect(rounds.filter((r) => r.trick)).toHaveLength(age === 5 ? 3 : 0);
      expect(rounds[0].trick).toBe(false);
    }
  });
});
