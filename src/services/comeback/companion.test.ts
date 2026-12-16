import { describe, expect, it } from "vitest";
import {
  GIFT_STICKERS,
  MAX_TREATS,
  MEALS_A_DAY,
  daysToGrow,
  giftFor,
  growStage,
  missedChild,
  todayOf,
  withFeed,
  withGift,
  withTreats,
  type Companion,
} from "./companion";

const base: Companion = {
  pet: "dog",
  treats: 3,
  careDays: 0,
  lastCareDay: null,
  today: { day: "", fed: 0, bathed: false, played: false },
  lastVisit: null,
  giftDays: [],
  gifts: [],
  together: [],
  togetherCount: 0,
  goodnights: 0,
};

describe("pet", () => {
  it("grows with the days it is fed, not the number of meals", () => {
    let c = base;
    c = withFeed(c, "2026-12-01").next;
    c = withFeed(c, "2026-12-01").next;
    expect(c.careDays).toBe(1);
    expect(c.treats).toBe(1);
    expect(todayOf(c, "2026-12-01").fed).toBe(2);
    expect(todayOf(c, "2026-12-02").fed).toBe(0);
    c = withTreats({ ...c, careDays: 2 }, 5);
    const r = withFeed(c, "2026-12-03");
    expect(r.ok).toBe(true);
    expect(r.grew).toBe(true);
    expect(growStage(r.next.careDays)).toBe(1);
  });

  it("does not eat without treats or once full", () => {
    expect(withFeed({ ...base, treats: 0 }, "2026-12-01").ok).toBe(false);
    const full = { ...base, today: { day: "2026-12-01", fed: MEALS_A_DAY, bathed: false, played: false } };
    expect(withFeed(full, "2026-12-01").ok).toBe(false);
  });

  it("caps treats", () => {
    expect(withTreats(base, 100).treats).toBe(MAX_TREATS);
  });

  it("stages and days to grow", () => {
    expect([0, 3, 7, 14, 40].map(growStage)).toEqual([0, 1, 2, 3, 3]);
    expect(daysToGrow(5)).toBe(2);
    expect(daysToGrow(14)).toBeNull();
  });

  it("misses the child after a day away", () => {
    expect(missedChild({ ...base, lastVisit: "2026-12-01" }, "2026-12-02")).toBe(false);
    expect(missedChild({ ...base, lastVisit: "2026-12-01" }, "2026-12-03")).toBe(true);
    expect(missedChild({ ...base, pet: null, lastVisit: "2026-12-01" }, "2026-12-09")).toBe(false);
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
