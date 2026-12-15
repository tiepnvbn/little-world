import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { SEQ_STORIES, storyById } from "./data";
import { buildSeqRounds, seqConfig } from "./logic";

describe("picture order", () => {
  it("has 3–4 step stories with a picture each", () => {
    for (const s of SEQ_STORIES) expect(s.steps.length >= 3 && s.steps.length <= 4, s.id).toBe(true);
  });

  it("deals the cards out of order and fits the age", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = seqConfig(age);
      const rounds = buildSeqRounds(cfg, seeded(age * 5));
      expect(rounds).toHaveLength(cfg.rounds);
      for (const r of rounds) {
        const n = storyById(r.story).steps.length;
        expect(n).toBeLessThanOrEqual(cfg.maxSteps);
        expect([...r.deck].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
        expect(r.deck.every((v, i) => v === i)).toBe(false);
      }
    }
  });
});
