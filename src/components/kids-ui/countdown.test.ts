import { describe, expect, it } from "vitest";
import { QUIET_MS, isBusy } from "./countdown";

describe("isBusy", () => {
  it("is busy while a finger is down, however long ago it moved", () => {
    expect(isBusy(100_000, 0, true)).toBe(true);
  });
  it("is busy right after a scroll or touch", () => {
    expect(isBusy(10_000, 10_000 - QUIET_MS + 1, false)).toBe(true);
  });
  it("is idle once the child has stopped for the quiet time", () => {
    expect(isBusy(10_000, 10_000 - QUIET_MS, false)).toBe(false);
  });
});
