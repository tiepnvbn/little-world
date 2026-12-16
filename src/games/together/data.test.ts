import { describe, expect, it } from "vitest";
import { CHALLENGES, challengesFor, todayChallenge } from "./data";

describe("together challenges", () => {
  it("have unique ids and something for every age", () => {
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    for (const age of [2, 3, 4, 5] as const) expect(challengesFor(age).length).toBeGreaterThan(5);
  });
  it("pick the same challenge all day, suited to the age", () => {
    const a = todayChallenge(2, "2026-12-16");
    expect(todayChallenge(2, "2026-12-16")).toBe(a);
    expect(a.minAge).toBeLessThanOrEqual(2);
  });
});
