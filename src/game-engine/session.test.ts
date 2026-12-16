import { describe, expect, it } from "vitest";
import { IDLE_GAP, SLEEP_GAP, current, overBy, stateOf, withMore, withTime, type Sitting } from "./session";

const T = 1_800_000_000_000;
const min = 60_000;

describe("sitting", () => {
  it("adds play time and starts a new sitting after a long break", () => {
    let s: Sitting | null = null;
    s = withTime(s, 300, T);
    s = withTime(s, 300, T + 6 * min);
    expect(s.seconds).toBe(600);
    expect(s.startedAt).toBe(T);
    const later = withTime(s, 60, T + 6 * min + IDLE_GAP);
    expect(later.seconds).toBe(60);
    expect(later.startedAt).toBe(T + 6 * min + IDLE_GAP);
  });

  it("is over once the limit is reached, counting live time", () => {
    const s = withTime(null, 19 * 60, T);
    expect(stateOf(s, 20, T)).toBe("playing");
    expect(stateOf(s, 20, T, 60)).toBe("over");
    expect(stateOf(s, 0, T, 9999)).toBe("playing");
    expect(overBy(s, 20, T, 90)).toBe(30);
  });

  it("sleeps after goodnight, then wakes up fresh", () => {
    const s: Sitting = { ...withTime(null, 1200, T), endedAt: T + min };
    expect(stateOf(s, 20, T + 10 * min)).toBe("sleeping");
    // Play time is not added while the bear sleeps.
    expect(withTime(s, 100, T + 10 * min).seconds).toBe(1200);
    expect(stateOf(s, 20, T + min + SLEEP_GAP)).toBe("playing");
    expect(current(s, T + min + SLEEP_GAP).seconds).toBe(0);
  });

  it("a parent's extra time wakes the bear and moves the limit from now", () => {
    const asleep: Sitting = { ...withTime(null, 25 * 60, T), endedAt: T + min };
    const more = withMore(asleep, 20, 600, T + 2 * min);
    expect(more.endedAt).toBeUndefined();
    expect(stateOf(more, 20, T + 2 * min)).toBe("playing");
    expect(stateOf(more, 20, T + 2 * min, 599)).toBe("playing");
    expect(stateOf(more, 20, T + 2 * min, 600)).toBe("over");
  });
});
