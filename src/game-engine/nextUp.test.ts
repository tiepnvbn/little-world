import { describe, expect, it } from "vitest";
import { nextUp } from "./nextUp";
import { EMPTY_MASTERY, type MasteryState } from "@/services/parent/mastery";
import type { ProgressMap } from "./progress";

const NOW = Date.parse("2026-12-17T08:00:00Z");
const all = () => true;
const played = (at: string, extra = {}) => ({ plays: 1, completions: 1, activeSeconds: 60, bestStars: 2, lastPlayedAt: at, ...extra });

describe("nextUp", () => {
  it("continues the game played last while it has stages left", () => {
    const p: ProgressMap = { counting: played("2026-12-16T08:00:00Z", { stagesCleared: 1, lastStars: 3 }), feelings: played("2026-12-10T08:00:00Z") };
    expect(nextUp(p, EMPTY_MASTERY, 4, all, NOW)).toMatchObject({ game: { id: "counting" }, reason: "continue" });
  });

  it("does not continue a game from long ago", () => {
    const p: ProgressMap = { counting: played("2026-12-01T08:00:00Z", { stagesCleared: 1 }) };
    expect(nextUp(p, EMPTY_MASTERY, 4, all, NOW)?.reason).toBe("new");
  });

  it("practises the skill with the most things still being learnt", () => {
    const rec = { r: 0, w: 2, days: [], last: "WW" };
    const m: MasteryState = { ...EMPTY_MASTERY, skills: { colors: { red: rec, blue: rec, green: rec, pink: rec } } } as MasteryState;
    expect(nextUp({}, m, 4, all, NOW)).toMatchObject({ game: { id: "color-matching" }, reason: "practice" });
  });

  it("suggests a new game from the area played least, among games the family can open", () => {
    const up = nextUp({}, EMPTY_MASTERY, 4, (id) => id !== "counting", NOW);
    expect(up?.reason).toBe("new");
    expect(up?.game.id).not.toBe("counting");
  });
});
