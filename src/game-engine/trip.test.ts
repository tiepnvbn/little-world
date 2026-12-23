import { describe, expect, it } from "vitest";
import { stopIndex, type Trip } from "./trip";

describe("stopIndex", () => {
  const t: Trip = { day: "2027-01-04", at: 1, stars: [0, 0], stops: [{ id: "a", href: "/games/a" }, { id: "b", href: "/games/b" }] };
  it("matches only the current stop", () => {
    expect(stopIndex(t, "b", false)).toBe(1);
    expect(stopIndex(t, "a", false)).toBe(-1);
    expect(stopIndex({ ...t, at: 2 }, "b", false)).toBe(-1);
  });
});
