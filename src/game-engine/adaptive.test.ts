import { describe, expect, it } from "vitest";
import { afterGame, playAge } from "./adaptive";

const run = (stars: number[]) => stars.reduce((s, x) => afterGame(s, x), {} as ReturnType<typeof afterGame>);

describe("difficulty that follows the child", () => {
  it("steps up after three 3-star games and down after two 1-star games", () => {
    expect(run([3, 3]).ageStep).toBe(0);
    expect(run([3, 3, 3]).ageStep).toBe(1);
    expect(run([3, 2, 3, 3]).ageStep).toBe(0);
    expect(run([1, 1]).ageStep).toBe(-1);
    expect(run([1, 2, 1]).ageStep).toBe(0);
  });

  it("moves at most one step from the age, and counts afresh after a change", () => {
    expect(run([3, 3, 3, 3, 3, 3]).ageStep).toBe(1);
    expect(run([1, 1, 1, 1]).ageStep).toBe(-1);
    expect(run([3, 3, 3, 1]).ageStep).toBe(1);
    expect(run([3, 3, 3, 1, 1]).ageStep).toBe(0);
  });

  it("keeps the age between 2 and 5, and only when turned on", () => {
    expect(playAge(5, { ageStep: 1 }, true)).toBe(5);
    expect(playAge(2, { ageStep: -1 }, true)).toBe(2);
    expect(playAge(3, { ageStep: 1 }, true)).toBe(4);
    expect(playAge(3, { ageStep: 1 }, false)).toBe(3);
  });
});
