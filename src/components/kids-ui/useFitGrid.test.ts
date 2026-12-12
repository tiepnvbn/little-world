import { describe, expect, it } from "vitest";
import { bestFit } from "./useFitGrid";

describe("bestFit", () => {
  it("puts cards in one row on a wide, short screen (phone on its side)", () => {
    expect(bestFit(3, 520, 280, 16, 300)).toEqual({ cols: 3, size: 162 });
  });

  it("stacks cards on a narrow, tall screen (phone upright)", () => {
    const fit = bestFit(4, 350, 480, 16, 300);
    expect(fit.cols).toBe(2);
    expect(fit.size).toBe(167);
  });

  it("never exceeds the max size and prefers wider rows on a tie", () => {
    expect(bestFit(3, 768, 1028, 16, 300)).toEqual({ cols: 2, size: 300 });
  });

  it("prefers a balanced 2×2 over 3+1", () => {
    expect(bestFit(4, 2000, 2000, 16, 300).cols).toBe(4);
    expect(bestFit(4, 960, 2000, 16, 300).cols).toBe(2);
  });

  it("returns zero size before layout", () => {
    expect(bestFit(3, 0, 0, 16, 300).size).toBe(0);
  });
});
