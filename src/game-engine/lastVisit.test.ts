import { describe, expect, it } from "vitest";
import { RECENT_MS, recentId } from "./lastVisit";

describe("last visit", () => {
  it("marks the last thing opened, for a few hours", () => {
    expect(recentId(null, 1000)).toBeNull();
    expect(recentId({ id: "pet", at: 1000 }, 2000)).toBe("pet");
    expect(recentId({ id: "pet", at: 1000 }, 1000 + RECENT_MS)).toBeNull();
  });
});
