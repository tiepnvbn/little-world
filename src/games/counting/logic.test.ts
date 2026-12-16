import { describe, expect, it } from "vitest";
import { PLACE_PICTURES } from "@/games/shared/placePictures";
import { COUNT_ITEMS, ITEMS, buildCountRounds, countConfig, countIndices } from "./logic";

describe("counting with place words", () => {
  it("counts met place pictures in plain rounds only, never in additions", () => {
    const met = countIndices(PLACE_PICTURES.slice(0, 3));
    expect(met.every((i) => i >= ITEMS.length)).toBe(true);
    let seen = 0;
    for (let k = 0; k < 40; k++) {
      for (const r of buildCountRounds(countConfig(5), Math.random, met)) {
        if (r.item >= ITEMS.length) {
          seen++;
          expect(r.groups).toHaveLength(1);
          expect(met).toContain(r.item);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("keeps the classic items when no place word was met", () => {
    const rounds = buildCountRounds(countConfig(3));
    expect(rounds.every((r) => r.item < ITEMS.length)).toBe(true);
    expect(COUNT_ITEMS.slice(ITEMS.length).every((i) => i.word)).toBe(true);
  });
});
