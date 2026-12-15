import { describe, expect, it } from "vitest";
import { GAMES, getGame } from "@/game-engine/registry";
import { WORLD_GAME_IDS } from "@/game-engine/world";
import { emptyProgress } from "@/game-engine/progress";
import { dayKey, type ActivityLog } from "./activity";
import { missedAreas, skillsReport } from "./skills";

const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));
const now = new Date(2026, 11, 15, 10);
const ago = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return dayKey(d);
};
const day = (games: Record<string, number>) => ({
  seconds: Object.values(games).reduce((a, b) => a + b, 0),
  games,
  words: [],
  letters: [],
});

describe("skills board", () => {
  it("adds up this week's time per area and leaves older days out", () => {
    const log: ActivityLog = { [ago(0)]: day({ pairs: 120, xylophone: 30 }), [ago(6)]: day({ pairs: 60 }), [ago(7)]: day({ pairs: 999 }) };
    const r = skillsReport(log, {}, corner, 3, now);
    expect(r.find((a) => a.domain.id === "thinking")!.weekSeconds).toBe(180);
    expect(r.find((a) => a.domain.id === "arts")!.weekSeconds).toBe(30);
    expect(missedAreas(r).map((a) => a.domain.id)).toEqual(["language", "movement", "feelings", "arts"]);
  });

  it("counts tried games and stars only for games that suit the age", () => {
    const progress = {
      pairs: { ...emptyProgress(), plays: 2, completions: 1, bestStars: 3 },
      pattern: { ...emptyProgress(), plays: 1, bestStars: 2 }, // 3 and up: not counted at age 2
    };
    const thinking = skillsReport({}, progress, corner, 2, now).find((a) => a.domain.id === "thinking")!;
    expect(thinking.tried).toBe(1);
    expect(thinking.stars).toBe(3);
    expect(thinking.maxStars).toBe(thinking.games * 3);
  });

  it("suggests a best-age game the child has played least", () => {
    for (const a of skillsReport({}, {}, corner, 4, now)) {
      if (!a.games) continue;
      expect(a.suggest, a.domain.id).toBeDefined();
      const g = getGame(a.suggest!.id)!;
      expect(g.domain).toBe(a.domain.id);
      expect(4 >= g.minAge && 4 <= g.maxAge).toBe(true);
    }
  });
});
