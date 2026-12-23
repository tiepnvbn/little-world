import { describe, expect, it } from "vitest";
import { EMPTY_JOURNEY, buildLeg, cornerGames, legTopics, restPlayable, withLegDone, type Journey, type LegContext } from "./journey";
import { EPISODE_STOP, type Trip } from "./trip";
import { getGame, isRecommended } from "./registry";
import { isGameFree } from "./world";

const ctx = (p: Partial<LegContext> = {}): LegContext => ({ age: 3, lang: "vi", pack: true, lesson: false, progress: {}, ...p });
const games = (stops: Trip["stops"]) => stops.flatMap((s) => (s.alt ? [s, s.alt] : [s]));
const trip = (leg: number, stops: Trip["stops"], stars = 3): Trip => ({ day: "2026-12-23", stops, at: stops.length, stars: stops.map(() => stars), leg });

/** Walks `n` legs, taking the first game at every stop. */
function walk(n: number, c: LegContext) {
  let j: Journey = EMPTY_JOURNEY;
  const legs: Trip["stops"][] = [];
  for (let leg = 1; leg <= n; leg++) {
    const stops = buildLeg(leg, j, c);
    legs.push(stops);
    j = withLegDone(j, trip(leg, stops), "🦄", c);
  }
  return { j, legs };
}

const EVERY = ([2, 3, 4, 5] as const).flatMap((age) =>
  (["vi", "en", "bi"] as const).flatMap((lang) => [true, false].flatMap((pack) => [true, false].map((lesson) => ctx({ age, lang, pack, lesson: lesson && pack && age >= 4 && lang !== "en" })))),
);

describe("buildLeg", () => {
  it("offers two different games at every stop, all open to the child, and ends with an episode", () => {
    for (const c of EVERY)
      for (const stops of walk(12, c).legs) {
        const name = JSON.stringify({ ...c, progress: undefined });
        expect(stops.at(-1), name).toEqual(EPISODE_STOP);
        expect(stops.length, name).toBe(c.lesson ? 4 : { 2: 4, 3: 5, 4: 6, 5: 6 }[c.age]);
        const all = games(stops.slice(0, -1));
        expect(new Set(all.map((s) => s.id)).size, name).toBe(all.length);
        for (const s of stops.slice(0, -1)) expect(s.alt, `${name} ${s.id}`).toBeTruthy();
        for (const s of all) {
          const g = getGame(s.id)!;
          expect(isRecommended(g, c.age), `${name} ${s.id}`).toBe(true);
          expect(c.pack || isGameFree(s.id), `${name} ${s.id}`).toBe(true);
          if (c.lang === "en") expect(g.domain).not.toBe("school");
          // A parent turns the microphone on; drawing and dressing up have no end.
          expect(["speak", "drawing", "dress-up", "kitchen", "stories"]).not.toContain(s.id);
        }
      }
  });

  it("opens the first leg with moving or music", () => {
    for (const c of EVERY) {
      expect(legTopics(1, c)[0]).toBe("active");
      const [first] = buildLeg(1, EMPTY_JOURNEY, c);
      for (const id of [first.id, first.alt!.id]) expect(["bear-says", "songs", "xylophone", "pop-bubbles", "roll-ball"]).toContain(id);
    }
  });

  it("does not repeat a sitting game from one leg to the next", () => {
    const { legs } = walk(10, ctx({ age: 3 }));
    for (let i = 1; i < legs.length; i++) {
      const before = new Set(legs[i - 1].map((s) => s.id));
      for (const s of legs[i]) if (getGame(s.id)!.domain === "thinking") expect(before.has(s.id), `leg ${i + 1}: ${s.id}`).toBe(false);
    }
  });

  it("meets many kinds of games in ten legs", () => {
    for (const age of [3, 4] as const) expect(new Set(walk(10, ctx({ age })).legs.flatMap((l) => games(l).map((s) => s.id))).size).toBeGreaterThanOrEqual(25);
    expect(new Set(walk(10, ctx({ age: 2 })).legs.flatMap((l) => games(l).map((s) => s.id))).size).toBeGreaterThanOrEqual(15);
  });

  it("brings a game that was left back later, and one played again and again sooner", () => {
    const c = ctx();
    const first = (j: Journey, x: LegContext, id: string) => {
      for (let leg = j.done + 1; leg < j.done + 40; leg++) {
        const stops = buildLeg(leg, j, x);
        if (games(stops).some((s) => s.id === id)) return leg;
        j = withLegDone(j, trip(leg, stops), "🦄", x);
      }
      return Infinity;
    };
    const { j } = walk(2, c);
    const id = buildLeg(1, EMPTY_JOURNEY, c)[1].id;
    const usual = first(j, c, id);
    expect(first({ ...j, left: { [id]: 1 } }, c, id)).toBeGreaterThan(usual);
    const loved = ctx({ progress: { [id]: { plays: 12, completions: 12, activeSeconds: 600, bestStars: 3 } } });
    expect(first(j, loved, id)).toBeLessThan(usual);
  });
});

describe("play corner", () => {
  it("starts with a handful, all new to nobody, and grows with every leg", () => {
    for (const c of EVERY) {
      const start = cornerGames(EMPTY_JOURNEY, c);
      expect(start.games.length).toBeGreaterThanOrEqual(4);
      expect(start.games.length).toBeLessThanOrEqual(6);
      expect(start.fresh.size).toBe(0);
      const { j } = walk(1, c);
      const after = cornerGames(j, c);
      expect(after.games.length).toBeGreaterThan(start.games.length);
      expect(after.fresh.has(after.games[0].id)).toBe(true);
      expect(after.fresh.has(j.last!.opened!)).toBe(true);
    }
  });

  it("keeps every game the child played before the map came", () => {
    const progress = { pattern: { plays: 1, completions: 0, activeSeconds: 5, bestStars: 0 } };
    expect(cornerGames(EMPTY_JOURNEY, ctx({ age: 2, progress })).games.map((g) => g.id)).toContain("pattern");
  });
});

describe("restPlayable", () => {
  it("notices a pack that ran out, but not at stops already passed", () => {
    const stops = [{ id: "clinic", href: "/games/clinic" }, { id: "counting", href: "/games/counting" }, EPISODE_STOP];
    const t = { ...trip(1, stops), at: 0 };
    expect(restPlayable(t, ctx())).toBe(true);
    expect(restPlayable(t, ctx({ pack: false }))).toBe(false);
    expect(restPlayable({ ...t, at: 1 }, ctx({ pack: false }))).toBe(true);
  });
});
