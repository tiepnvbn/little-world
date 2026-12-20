import { describe, expect, it } from "vitest";
import { placeOfWeek, todayPick, weekIndex } from "./today";
import { PLACES, isGameFree } from "./world";
import { getGame } from "./registry";

const all = () => true;
const freeOnly = (p: { free?: boolean }) => !!p.free;

describe("today's pick", () => {
  it("keeps one week together, Monday to Sunday", () => {
    expect(weekIndex(new Date(2026, 11, 14))).toBe(weekIndex(new Date(2026, 11, 20)));
    expect(weekIndex(new Date(2026, 11, 21))).toBe(weekIndex(new Date(2026, 11, 14)) + 1);
  });

  it("rotates the place of the week through every open place", () => {
    const seen = new Set<string>();
    for (let w = 0; w < 12; w++) seen.add(placeOfWeek(new Date(2026, 0, 5 + w * 7), all).id);
    expect(seen.size).toBe(PLACES.filter((p) => p.learn).length);
  });

  it("only suggests free things to families without the world pack", () => {
    for (let i = 0; i < 60; i++) {
      const pick = todayPick(new Date(2026, 0, 1 + i), 3, freeOnly);
      const id = pick.kind === "place" ? pick.gameId : pick.game.id;
      expect(isGameFree(id), `${i}: ${id}`).toBe(true);
    }
  });

  it("gives two-year-olds only the places made for them, never role play", () => {
    for (let i = 0; i < 28; i++) {
      const pick = todayPick(new Date(2026, 0, 5 + i), 2, all);
      if (pick.kind !== "place") continue;
      expect(["home", "body"], `${i}: ${pick.place.id}`).toContain(pick.place.id);
      expect(pick.layer).not.toBe("play");
    }
  });

  it("never suggests the Vietnamese school games in English mode", () => {
    for (const age of [4, 5] as const)
      for (let i = 0; i < 70; i++) {
        const pick = todayPick(new Date(2026, 0, 1 + i), age, all, true, "en");
        if (pick.kind === "game") expect(pick.game.domain).not.toBe("school");
      }
  });

  it("always links to a real game that suits the age", () => {
    for (const age of [2, 3, 4, 5] as const)
      for (let i = 0; i < 14; i++) {
        const pick = todayPick(new Date(2026, 5, 1 + i), age, all);
        const id = pick.kind === "place" ? pick.gameId : pick.game.id;
        expect(getGame(id), id).toBeDefined();
        expect(pick.href.startsWith(`/games/${id}`)).toBe(true);
      }
  });
});
