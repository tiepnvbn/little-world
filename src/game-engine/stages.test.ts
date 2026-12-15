import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "./types";
import { GAMES } from "./registry";
import { afterStage, currentStage, isStaged, stageLevel, stagePath, stickerFor } from "./stages";

describe("stages", () => {
  it("gives every age 3 to 5 stages, from a level below to one above, with 5+ for 5-year-olds", () => {
    for (const age of AGE_GROUPS) {
      const path = stagePath(age);
      expect(path.length).toBeGreaterThanOrEqual(3);
      expect(path.length).toBeLessThanOrEqual(5);
      expect(path).toEqual([...path].sort());
      expect(path.at(-1)).toBe(Math.min(6, age + 1));
    }
    expect(stagePath(5)).toContain(6);
  });

  it("opens the next stage only from the frontier and with 2 stars or more", () => {
    expect(afterStage(0, 0, 2, 3)).toBe(1);
    expect(afterStage(0, 0, 1, 3)).toBe(0);
    expect(afterStage(2, 0, 3, 3)).toBe(2);
    expect(afterStage(4, 3, 3, 3)).toBe(4);
    expect(currentStage(9, 3)).toBe(3);
  });

  it("plays a level easier while the child struggles", () => {
    expect(stageLevel(4, 1, 0, true)).toBe(4);
    expect(stageLevel(4, 1, -1, true)).toBe(3);
    expect(stageLevel(4, 1, -1, false)).toBe(4);
    expect(stageLevel(2, 0, -1, true)).toBe(2);
  });

  it("stages only round-based skills games, each stage with a sticker", () => {
    const staged = GAMES.filter(isStaged).map((g) => g.id);
    expect(staged).toContain("pairs");
    expect(staged).not.toContain("drawing");
    expect(staged).not.toContain("supermarket");
    expect(stickerFor("pairs", 0)).not.toBe(stickerFor("pairs", 1));
  });
});
