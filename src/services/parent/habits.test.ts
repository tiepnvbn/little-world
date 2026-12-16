import { describe, expect, it } from "vitest";
import { habitWeek, withDone, withFocus, type HabitLog } from "./habits";

describe("habit log", () => {
  it("ticks, unticks and lists the week", () => {
    const now = new Date(2026, 11, 16, 9);
    let log: HabitLog = withFocus({ done: {} }, "teeth");
    log = withDone(log, "teeth", "2026-12-15", now);
    log = withDone(log, "teeth", "2026-12-16", now);
    log = withDone(log, "teeth", "2026-12-16", now);
    expect(log.done).toEqual({ "2026-12-15": ["teeth"] });
    expect(habitWeek(log, "teeth", now).map((d) => d.done)).toEqual([false, false, false, false, false, true, false]);
    expect(log.focus).toBe("teeth");
  });
});
