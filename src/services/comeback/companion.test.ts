import { describe, expect, it } from "vitest";
import {
  GIFT_STICKERS,
  MAX_TREATS,
  MEALS_A_DAY,
  GROW_AT,
  RAINBOW,
  giftFor,
  growProgress,
  growStage,
  missedChild,
  newTripReady,
  petSize,
  restore,
  strongEnough,
  todayOf,
  withCare,
  withFeed,
  withGift,
  withTreats,
  withTrip,
  type Companion,
} from "./companion";

const base: Companion = {
  pet: "dog",
  treats: 3,
  careDays: 0,
  lastCareDay: null,
  growth: 0,
  today: { day: "", fed: 0, bathed: false, played: false, slept: false },
  storyTold: true,
  colours: [],
  lastTripDay: null,
  lastVisit: null,
  giftDays: [],
  gifts: [],
  together: [],
  togetherCount: 0,
  goodnights: 0,
};

describe("pet", () => {
  it("grows with every meal, and reaches the next stage on the first day", () => {
    let c = base;
    const sizes = [petSize(c.growth)];
    let grew = false;
    for (let i = 0; i < MEALS_A_DAY; i++) {
      const r = withFeed(c, "2026-12-01");
      c = r.next;
      grew = r.grew;
      sizes.push(petSize(c.growth));
    }
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
    expect(new Set(sizes).size).toBe(sizes.length);
    expect(grew).toBe(true);
    expect(growStage(c.growth)).toBe(1);
    expect(c.careDays).toBe(1);
    expect(c.treats).toBe(0);
    expect(todayOf(c, "2026-12-02").fed).toBe(0);
  });

  it("grows from a bath, a game and a nap once a day each", () => {
    let c = withCare(base, "bathed", "2026-12-01").next;
    c = withCare(c, "bathed", "2026-12-01").next;
    expect(c.growth).toBe(1);
    c = withCare(withCare(c, "played", "2026-12-01").next, "slept", "2026-12-01").next;
    expect(c.growth).toBe(3);
    expect(withCare(c, "bathed", "2026-12-02").next.growth).toBe(4);
  });

  it("keeps the size of a pet raised before growth points", () => {
    expect([0, 3, 7, 14, 40].map((careDays) => growStage(restore({ careDays }).growth))).toEqual([0, 1, 2, 3, 3]);
    expect(restore({ careDays: 7, growth: 5 }).growth).toBe(5);
    expect(restore({ pet: "cat" }).storyTold).toBe(false);
  });

  it("does not eat without treats or once full", () => {
    expect(withFeed({ ...base, treats: 0 }, "2026-12-01").ok).toBe(false);
    const full = { ...base, today: { day: "2026-12-01", fed: MEALS_A_DAY, bathed: false, played: false, slept: false } };
    expect(withFeed(full, "2026-12-01").ok).toBe(false);
  });

  it("caps treats", () => {
    expect(withTreats(base, 100).treats).toBe(MAX_TREATS);
  });

  it("stages", () => {
    expect(GROW_AT.map(growStage)).toEqual([0, 1, 2, 3]);
    expect(growProgress(GROW_AT[1])).toBe(0);
    expect(growProgress(GROW_AT[3] + 9)).toBe(1);
  });

  it("misses the child after a day away", () => {
    expect(missedChild({ ...base, lastVisit: "2026-12-01" }, "2026-12-02")).toBe(false);
    expect(missedChild({ ...base, lastVisit: "2026-12-01" }, "2026-12-03")).toBe(true);
    expect(missedChild({ ...base, pet: null, lastVisit: "2026-12-01" }, "2026-12-09")).toBe(false);
  });
});

describe("trips", () => {
  it("brings one new colour a day, in the rainbow's order", () => {
    const c: Companion = { ...base, treats: 0 };
    expect(withTrip(c, "green", "2026-12-01").found).toBe(false);
    const r = withTrip(c, "red", "2026-12-01");
    expect(r.found).toBe(true);
    expect(r.next).toMatchObject({ colours: ["red"], treats: 2, growth: 2 });
    expect(newTripReady(r.next, "2026-12-01")).toBe(false);
    expect(withTrip(r.next, "orange", "2026-12-01").next).toBe(r.next);
    // Visiting an old friend does not use up the day's new trip.
    expect(withTrip(r.next, "red", "2026-12-02").next).toBe(r.next);
    expect(withTrip(r.next, "orange", "2026-12-02").found).toBe(true);
  });

  it("still gives food once a day when the rainbow is whole", () => {
    const c: Companion = { ...base, treats: 0, colours: [...RAINBOW], lastTripDay: "2026-12-07" };
    expect(withTrip(c, "red", "2026-12-07").next).toBe(c);
    const r = withTrip(c, "blue", "2026-12-08");
    expect(r.found).toBe(false);
    expect(r.next.treats).toBe(2);
    expect(r.next.colours).toHaveLength(7);
  });

  it("needs a meal first, unless there is no food", () => {
    expect(strongEnough(base, "2026-12-01")).toBe(false);
    expect(strongEnough({ ...base, treats: 0 }, "2026-12-01")).toBe(true);
    expect(strongEnough(withFeed(base, "2026-12-01").next, "2026-12-01")).toBe(true);
  });
});

describe("daily gift", () => {
  it("opens once a day, gives a new sticker and treats", () => {
    const r = withGift({ ...base, treats: 0 }, "2026-12-01");
    expect(r.sticker).not.toBeNull();
    expect(r.next.gifts).toEqual([r.sticker]);
    expect(r.next.treats).toBe(3);
    expect(withGift(r.next, "2026-12-01").sticker).toBeNull();
  });

  it("does not repeat stickers until all are collected", () => {
    let c = base;
    for (let d = 1; d <= GIFT_STICKERS.length; d++) c = withGift(c, `2027-01-${String(d).padStart(2, "0")}`).next;
    expect(new Set(c.gifts).size).toBe(GIFT_STICKERS.length);
    expect(GIFT_STICKERS).toContain(giftFor(c, "2027-03-01"));
  });
});
