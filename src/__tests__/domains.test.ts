import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { DOMAINS, GAMES, ageFit, domainGames, getGame } from "@/game-engine/registry";
import { WORLD_GAME_IDS } from "@/game-engine/world";
import { todayPick } from "@/game-engine/today";

const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));

describe("skill areas and ages", () => {
  it("gives every skills-corner game an area and best ages inside its ages", () => {
    for (const g of corner) {
      expect(g.domain, g.id).toBeDefined();
      expect(DOMAINS.map((d) => d.id)).toContain(g.domain);
      const [lo, hi] = g.bestAge!;
      expect(lo <= hi && lo >= g.minAge && hi <= g.maxAge, g.id).toBe(true);
    }
  });

  it("gives every game, map lessons too, best ages at most two groups wide (see docs/AGE-GUIDE.md)", () => {
    for (const g of GAMES) {
      expect(g.bestAge, g.id).toBeDefined();
      const [lo, hi] = g.bestAge!;
      expect(lo <= hi && lo >= g.minAge && hi <= g.maxAge && hi - lo <= 1, g.id).toBe(true);
    }
    // Every age has games that suit it best.
    for (const age of AGE_GROUPS) expect(corner.filter((g) => ageFit(g, age) === 2).length, `${age}`).toBeGreaterThanOrEqual(5);
  });

  it("lists best-age games first, out-of-age games last, and hides them on request", () => {
    for (const age of AGE_GROUPS)
      for (const d of DOMAINS) {
        const list = domainGames(corner, d.id, age);
        const fits = list.map((g) => ageFit(g, age));
        expect(fits).toEqual([...fits].sort((a, b) => b - a));
        expect(domainGames(corner, d.id, age, true).every((g) => ageFit(g, age) > 0)).toBe(true);
      }
    // Pattern is for 3 and up: last for a 2-year-old, gone when hidden.
    const thinking2 = domainGames(corner, "thinking", 2);
    expect(thinking2.at(-1)?.id).not.toBe(undefined);
    expect(ageFit(getGame("pattern")!, 2)).toBe(0);
    expect(domainGames(corner, "thinking", 2, true).map((g) => g.id)).not.toContain("pattern");
  });

  it("suggests a playable skill game on skill and creative days", () => {
    for (const age of AGE_GROUPS)
      for (let day = 0; day < 70; day++) {
        const d = new Date(2026, 0, 1 + day);
        const pick = todayPick(d, age, () => true);
        if (pick.kind === "game") expect(ageFit(pick.game, age), `${pick.game.id} ${age}`).toBeGreaterThan(0);
      }
  });
});
