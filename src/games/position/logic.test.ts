import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { buildPositionRounds, positionConfig } from "./logic";

describe("where is it", () => {
  it("asks only about places the age knows and always shows the answer", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = positionConfig(age);
      const rounds = buildPositionRounds(cfg, seeded(age));
      expect(rounds).toHaveLength(cfg.rounds);
      for (const r of rounds) {
        expect(cfg.spots).toContain(r.spot);
        expect(r.options).toContain(r.spot);
        expect([...r.options].sort()).toEqual([...cfg.spots].sort());
      }
    }
    expect(positionConfig(2).spots).toEqual(["on", "under"]);
  });
});
