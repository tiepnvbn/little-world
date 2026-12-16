import { describe, expect, it } from "vitest";
import { HABITS, habitLines } from "./data";
import { choiceCount, habitStars, stepChoices } from "./logic";

describe("habits", () => {
  it("always offers the right step once, among distinct pictures", () => {
    for (const h of HABITS)
      for (let at = 0; at < h.steps.length; at++)
        for (const n of [choiceCount(2), choiceCount(5)]) {
          const c = stepChoices(h, at, n);
          expect(c).toHaveLength(n);
          expect(c.filter((x) => x === h.steps[at])).toHaveLength(1);
          expect(new Set(c.map((x) => x.emoji)).size).toBe(n);
          // Earlier steps are never offered again.
          expect(c.some((x) => h.steps.indexOf(x) >= 0 && h.steps.indexOf(x) < at)).toBe(false);
        }
  });

  it("has unique pictures inside each habit and both languages for every line", () => {
    for (const h of HABITS) expect(new Set(h.steps.map((s) => s.emoji)).size).toBe(h.steps.length);
    expect(habitLines().every((l) => l.vi && l.en)).toBe(true);
    expect(habitStars(0)).toBe(3);
    expect(habitStars(9)).toBe(1);
  });
});
