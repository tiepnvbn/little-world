import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import type { PlayLevel } from "@/game-engine/types";
import { pictureKeys } from "@/components/kids-ui/Icon3D";
import { BALL_FRIENDS, ballLands, ballRounds, catchReach, comfortRounds, popRounds, SORROWS, sorrowById, standX, waterRounds } from "./data";

const LEVELS: PlayLevel[] = [2, 3, 4];
const plays = <T,>(build: (l: PlayLevel, r: () => number) => T[], l: PlayLevel) => Array.from({ length: 60 }, (_, i) => build(l, seeded(i))).flat();

describe("games for 2-year-olds", () => {
  it("always has a bubble to pop, and asks for a colour only from age 3", () => {
    for (const l of LEVELS)
      for (const r of plays(popRounds, l)) {
        expect(r.bubbles.length).toBeLessThanOrEqual(9);
        if (l === 2) expect(r.color).toBeUndefined();
        if (r.color) {
          expect(r.bubbles).toContain(r.color);
          expect(r.bubbles.some((b) => b !== r.color)).toBe(true);
        }
      }
  });

  it("plants the number of flowers it says, two or more", () => {
    for (const l of LEVELS) for (const r of plays(waterRounds, l)) expect(r.flowers.length).toBeGreaterThanOrEqual(2);
    expect(waterRounds(4).at(-1)!.flowers).toHaveLength(6);
  });

  it("a straight push reaches a friend in the middle, whatever the aim at age 2", () => {
    for (const r of plays(ballRounds, 2)) {
      expect(ballLands({ dx: 0, dy: -40 }, 400, 340, r.stand, catchReach(2))).toBe(r.friend);
      expect(ballLands({ dx: 60, dy: -40 }, 400, 340, r.stand, catchReach(2))).toBe(r.friend);
    }
  });

  it("a push towards a friend reaches that friend, and never someone else", () => {
    const [far, width] = [400, 340];
    for (const l of [3, 4] as PlayLevel[])
      for (const r of plays(ballRounds, l)) {
        expect(new Set(r.stand.map((s) => s.at)).size).toBe(r.stand.length);
        for (const s of r.stand) expect(ballLands({ dx: (standX(s.at) - 0.5) * width, dy: -far }, far, width, r.stand, catchReach(l))).toBe(s.id);
      }
    expect(ballLands({ dx: 0, dy: 30 }, far, width, [{ id: "bear", at: 1 }], 1)).toBeNull();
    expect(ballLands({ dx: 0, dy: -30 }, far, width, [{ id: "bear", at: 0 }], catchReach(3))).toBeNull();
  });

  it("offers one thing that helps, and no other that would help too", () => {
    for (const l of LEVELS)
      for (const r of plays(comfortRounds, l)) {
        expect(new Set(r.options).size).toBe(l);
        expect(r.options).toContain(r.answer);
        for (const o of r.options) if (o !== r.answer) expect([...sorrowById(r.answer).also, ...sorrowById(o).also.filter((x) => x === r.answer)]).not.toContain(o);
      }
  });

  it("names only real sorrows, and has a drawing for each comfort", () => {
    const ids = SORROWS.map((s) => s.id);
    for (const s of SORROWS) {
      for (const a of s.also) expect(ids).toContain(a);
      expect(pictureKeys(s.emoji), s.id).not.toBeNull();
    }
    expect(new Set(BALL_FRIENDS.map((f) => f.id)).size).toBe(BALL_FRIENDS.length);
  });
});
