import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { buildFindTargets, EASY_BODY_PARTS, findPool, findRoundLength, findStars } from "./findLogic";
import { BODY_PARTS, ROOMS } from "./words";

describe("find it game", () => {
  it("never asks the same word twice in a row", () => {
    for (let seed = 1; seed < 50; seed++) {
      const t = buildFindTargets(["a", "b", "c"], 7, seeded(seed));
      expect(t).toHaveLength(7);
      for (let i = 1; i < t.length; i++) expect(t[i]).not.toBe(t[i - 1]);
    }
  });

  it("asks different words until the pool runs out", () => {
    const ids = ROOMS[0].words.map((w) => w.id);
    const t = buildFindTargets(ids, 5, seeded(3));
    expect(new Set(t).size).toBe(5);
  });

  it("gives small children easy body parts and short rounds", () => {
    const ids = BODY_PARTS.words.map((w) => w.id);
    expect(EASY_BODY_PARTS.every((id) => ids.includes(id))).toBe(true);
    expect(findPool(ids, 2, EASY_BODY_PARTS)).toEqual(ids.filter((id) => EASY_BODY_PARTS.includes(id)));
    expect(findPool(ids, 4, EASY_BODY_PARTS)).toEqual(ids);
    expect(findRoundLength(2)).toBe(3);
    expect(findRoundLength(4)).toBe(5);
  });

  it("always gives at least one star", () => {
    expect(findStars(0)).toBe(3);
    expect(findStars(3)).toBe(2);
    expect(findStars(99)).toBe(1);
  });
});
