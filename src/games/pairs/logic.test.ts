import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { PAIRS, mixedUp } from "./data";
import { buildPairsRounds, pairsConfig } from "./logic";

describe("things that go together", () => {
  it("has unique pictures", () => {
    const emojis = PAIRS.flatMap((p) => [p.a.emoji, p.b.emoji]);
    expect(new Set(emojis).size).toBe(emojis.length);
  });

  it("puts the partner among distinct options with no repeats", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = pairsConfig(age);
      const rounds = buildPairsRounds(cfg, seeded(age + 3));
      expect(new Set(rounds.map((r) => r.pair)).size).toBe(cfg.rounds);
      for (const r of rounds) {
        expect(r.options).toHaveLength(cfg.options);
        expect(new Set(r.options).size).toBe(cfg.options);
        expect(r.options).toContain(r.pair);
      }
    }
  });

  it("never offers two things that both go with the picture", () => {
    for (let seed = 0; seed < 200; seed++)
      for (const r of buildPairsRounds(pairsConfig(6), seeded(seed)))
        expect(r.options.filter((o) => mixedUp(r.pair, o))).toEqual([]);
  });
});
