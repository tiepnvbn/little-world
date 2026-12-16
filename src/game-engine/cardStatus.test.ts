import { describe, expect, it } from "vitest";
import { cardStatus, lastPlayed, toneOf } from "./cardStatus";
import { emptyProgress } from "./progress";

describe("card status", () => {
  it("shows nothing for a game never played", () => {
    expect(cardStatus(undefined, 3, true)).toEqual({ played: false, percent: null, tone: null });
  });
  it("shows stages cleared as a percent and the last play's result", () => {
    const p = { ...emptyProgress(), plays: 3, completions: 2, stagesCleared: 2, bestStars: 3, lastStars: 2 };
    expect(cardStatus(p, 3, true)).toEqual({ played: true, percent: 50, tone: "good" });
    expect(cardStatus(p, 3, false).percent).toBeNull();
  });
  it("falls back to recent stars for older saves", () => {
    const p = { ...emptyProgress(), plays: 1, completions: 1, bestStars: 3, recentStars: [1] };
    expect(cardStatus(p, 3, true).tone).toBe("try");
  });
  it("tones", () => {
    expect([toneOf(3), toneOf(2), toneOf(1), toneOf(null)]).toEqual(["perfect", "good", "try", null]);
  });
  it("finds the game played last", () => {
    const at = (s: string) => ({ ...emptyProgress(), lastPlayedAt: s });
    expect(lastPlayed({ a: at("2026-12-16T10:00:00Z"), b: at("2026-12-16T11:00:00Z") }, ["a", "b", "c"])).toBe("b");
    expect(lastPlayed({}, ["a"])).toBeNull();
  });
});
