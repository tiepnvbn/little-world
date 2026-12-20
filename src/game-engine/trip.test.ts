import { describe, expect, it } from "vitest";
import { buildTrip, tripLength, stopIndex, type Trip } from "./trip";
import { getGame } from "./registry";
import { PLACES } from "./world";

const all = () => true;
const days = Array.from({ length: 14 }, (_, i) => new Date(2027, 0, 4 + i, 18));

describe("buildTrip", () => {
  it("has the length for the age, no repeats, games the child can play", () => {
    for (const age of [2, 3, 4, 5] as const) {
      for (const d of days) {
        const stops = buildTrip(d, age, all, true, "vi");
        expect(stops.length).toBe(tripLength(age));
        expect(new Set(stops.map((s) => s.id)).size).toBe(stops.length);
        for (const s of stops) {
          const g = getGame(s.id)!;
          expect(g, s.id).toBeTruthy();
          expect(age >= g.minAge && age <= g.maxAge, `${s.id} at ${age}`).toBe(true);
        }
      }
    }
  });

  it("mixes areas and has a movement or music break", () => {
    for (const d of days) {
      const stops = buildTrip(d, 4, all, true, "vi");
      const domains = new Set(stops.map((s) => getGame(s.id)!.domain));
      expect(domains.size).toBeGreaterThanOrEqual(4);
      expect(stops.some((s) => ["movement", "arts"].includes(getGame(s.id)!.domain ?? ""))).toBe(true);
    }
  });

  it("gives five-year-olds a school stop, never in English mode", () => {
    for (const d of days) {
      expect(buildTrip(d, 5, all, true, "vi").some((s) => getGame(s.id)!.domain === "school")).toBe(true);
      expect(buildTrip(d, 5, all, true, "en").some((s) => getGame(s.id)!.domain === "school")).toBe(false);
    }
  });

  it("never asks for the microphone (a parent turns it on)", () => {
    for (const d of days) for (const age of [2, 3, 4, 5] as const) expect(buildTrip(d, age, all, true, "vi").map((s) => s.id)).not.toContain("speak");
  });

  it("changes from day to day", () => {
    const a = buildTrip(days[0], 4, all, true).map((s) => s.id).join();
    const b = buildTrip(days[1], 4, all, true).map((s) => s.id).join();
    expect(a).not.toBe(b);
  });

  it("works with only the free places", () => {
    const free = (p: (typeof PLACES)[number]) => !!p.free;
    for (const age of [2, 3, 4, 5] as const) expect(buildTrip(days[0], age, free, false).length).toBeGreaterThanOrEqual(3);
  });
});

describe("stopIndex", () => {
  const t: Trip = { day: "2027-01-04", at: 1, stars: [0, 0], stops: [{ id: "a", href: "/games/a" }, { id: "b", href: "/games/b" }] };
  it("matches only the current stop", () => {
    expect(stopIndex(t, "b", false)).toBe(1);
    expect(stopIndex(t, "a", false)).toBe(-1);
    expect(stopIndex({ ...t, at: 2 }, "b", false)).toBe(-1);
  });
});
