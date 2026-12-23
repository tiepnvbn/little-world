import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { AGE_GROUPS } from "@/game-engine/types";
import { JOBS, SITUATIONS, exploreLines, floatRounds, jobRounds, kindRounds } from "./data";
import { STORIES, storyLines } from "@/games/stories/data";
import { FOODS, TOOLS, kitchenLines } from "@/games/kitchen/data";

describe("explore, stories and kitchen content", () => {
  it("has exactly one kind choice per situation", () => {
    for (const s of SITUATIONS) expect(s.choices.filter((c) => c.good)).toHaveLength(1);
  });

  it("builds rounds with the answer among distinct options", () => {
    for (const age of [...AGE_GROUPS, 6] as const)
      for (const r of [...kindRounds(age), ...floatRounds(age), ...jobRounds(age)]) {
        expect(r.options).toContain(r.answer);
        expect(new Set(r.options).size).toBe(r.options.length);
      }
    expect(new Set(JOBS.map((j) => j.person)).size).toBe(JOBS.length);
  });

  it("has every line in both languages", () => {
    for (const l of [...exploreLines(), ...storyLines(), ...kitchenLines()]) {
      expect(l.vi.length).toBeGreaterThan(0);
      expect(l.en.length).toBeGreaterThan(0);
    }
    expect(STORIES.every((s) => s.pages.length >= 4)).toBe(true);
    expect(new Set(FOODS.map((f) => f.emoji)).size).toBe(FOODS.length);
    expect(TOOLS).toHaveLength(4);
  });

  it("does not keep the kind choice in the same place", () => {
    const first = Array.from({ length: 100 }, (_, i) => kindRounds(4, seeded(i))).flat();
    const share = first.filter((r) => r.options[0] === r.answer).length / first.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
  });
});
