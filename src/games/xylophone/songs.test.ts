import { describe, expect, it } from "vitest";
import { BARS, SONGS } from "./songs";

describe("xylophone songs", () => {
  it("only uses the eight bars", () => {
    for (const s of SONGS) {
      expect(s.notes.length).toBeGreaterThan(10);
      for (const i of s.notes) expect(i >= 0 && i < BARS.length, `${s.id} ${i}`).toBe(true);
    }
  });
});
