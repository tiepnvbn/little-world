import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { AGE_GROUPS } from "@/game-engine/types";
import { GAMES, sortForAge } from "@/game-engine/registry";
import { animalConfig, buildAnimalRounds } from "@/games/animal-sounds/logic";
import { buildColorRounds, colorConfig } from "@/games/color-matching/logic";
import { buildCountRounds, countConfig, makeOptions } from "@/games/counting/logic";
import { buildBoards, puzzleConfig } from "@/games/puzzles/logic";
import { floodFill } from "@/games/drawing/floodFill";

describe("registry", () => {
  it("has the 5 MVP games with unique ids", () => {
    expect(GAMES.map((g) => g.id)).toEqual(["animal-sounds", "color-matching", "counting", "shape-puzzle", "drawing"]);
  });
  it("never hides games, only reorders", () => {
    for (const age of AGE_GROUPS) expect(sortForAge(GAMES, age)).toHaveLength(GAMES.length);
  });
});

describe.each(AGE_GROUPS)("age %i", (age) => {
  it("animal rounds contain the answer once among distinct options", () => {
    const cfg = animalConfig(age);
    for (const r of buildAnimalRounds(cfg, seeded(age))) {
      expect(r.options).toHaveLength(cfg.options);
      expect(new Set(r.options).size).toBe(cfg.options);
      expect(r.options.filter((o) => o === r.answer)).toHaveLength(1);
    }
  });
  it("colour rounds include the target basket", () => {
    const cfg = colorConfig(age);
    const rounds = buildColorRounds(cfg, seeded(age));
    expect(rounds).toHaveLength(cfg.rounds);
    for (const r of rounds) {
      expect(r.baskets).toContain(r.color);
      expect(new Set(r.baskets).size).toBe(cfg.baskets);
    }
  });
  it("counting answers stay in range and appear in options", () => {
    const cfg = countConfig(age);
    for (const r of buildCountRounds(cfg, seeded(age))) {
      expect(r.answer).toBeGreaterThanOrEqual(1);
      expect(r.answer).toBeLessThanOrEqual(cfg.max);
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(r.options.length);
    }
  });
  it("puzzle boards use each shape once", () => {
    for (const b of buildBoards(puzzleConfig(age), seeded(age))) {
      expect([...b.tray].sort()).toEqual([...b.slots].sort());
    }
  });
});

describe("counting options", () => {
  it("toddler range 1–3 gives small numbers", () => {
    expect(makeOptions(2, 2, 1, 3, seeded(1)).every((n) => n >= 1 && n <= 3)).toBe(true);
  });
});

describe("floodFill", () => {
  const img = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(255) }) as unknown as ImageData;
  it("fills a blank image fully", () => {
    const i = img(4, 4);
    expect(floodFill(i, null, 0, 0, [255, 0, 0])).toBe(true);
    for (let p = 0; p < 16; p++) expect(i.data[p * 4 + 1]).toBe(0);
  });
  it("stops at mask lines", () => {
    const i = img(5, 1);
    const mask = new Uint8ClampedArray(5 * 4);
    mask[2 * 4 + 3] = 255; // wall at x=2
    floodFill(i, mask, 0, 0, [0, 0, 255]);
    expect(i.data[0]).toBe(0); // x=0 filled
    expect(i.data[4 * 4]).toBe(255); // x=4 untouched
  });
});
