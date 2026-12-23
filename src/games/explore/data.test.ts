import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { AGE_GROUPS } from "@/game-engine/types";
import { pictureKeys } from "@/components/kids-ui/Icon3D";
import { JOBS, SITUATIONS, THINGS, exploreLines, floatRounds, jobById, jobRounds, kindRounds } from "./data";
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

  it("never offers a job that could also be right", () => {
    for (let seed = 0; seed < 100; seed++)
      for (const r of jobRounds(5, seeded(seed))) {
        expect(r.options).toHaveLength(4);
        for (const other of r.options) expect(jobById(r.answer).near).not.toContain(other);
      }
  });

  it("has enough to last a few plays, each with a picture of our own", () => {
    expect(SITUATIONS.length).toBeGreaterThanOrEqual(20);
    expect(JOBS.length).toBeGreaterThanOrEqual(20);
    expect(THINGS.length).toBeGreaterThanOrEqual(30);
    const pictures = [...JOBS.flatMap((j) => [j.person, j.tool]), ...THINGS.map((t) => t.emoji)];
    expect(pictures.filter((e) => pictureKeys(e)?.length !== 1)).toEqual([]);
  });

  it("does not keep the kind choice in the same place", () => {
    const first = Array.from({ length: 100 }, (_, i) => kindRounds(4, seeded(i))).flat();
    const share = first.filter((r) => r.options[0] === r.answer).length / first.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
  });
});
