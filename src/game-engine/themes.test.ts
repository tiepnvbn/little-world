import { describe, expect, it } from "vitest";
import { lunarToSolar } from "./lunar";
import { activeTheme, seasonOn } from "./themes";

const ymd = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

describe("lunar calendar", () => {
  it("finds Tết", () => {
    expect(ymd(lunarToSolar(1, 1, 2025))).toBe("2025-1-29");
    expect(ymd(lunarToSolar(1, 1, 2026))).toBe("2026-2-17");
    expect(ymd(lunarToSolar(1, 1, 2027))).toBe("2027-2-6");
    expect(ymd(lunarToSolar(1, 1, 2028))).toBe("2028-1-26");
    // Vietnam (UTC+7) celebrates a day before China in 2030.
    expect(ymd(lunarToSolar(1, 1, 2030))).toBe("2030-2-2");
  });
  it("finds Trung thu", () => {
    expect(ymd(lunarToSolar(15, 8, 2025))).toBe("2025-10-6");
    expect(ymd(lunarToSolar(15, 8, 2026))).toBe("2026-9-25");
    expect(ymd(lunarToSolar(15, 8, 2027))).toBe("2027-9-15");
  });
});

describe("seasons", () => {
  const on = (y: number, m: number, d: number) => seasonOn(new Date(y, m - 1, d));
  it("christmas and new year", () => {
    expect(on(2026, 11, 30)).toBeNull();
    expect(on(2026, 12, 1)).toEqual({ theme: "christmas", key: "christmas-2026" });
    expect(on(2026, 12, 27)?.theme).toBe("christmas");
    expect(on(2026, 12, 28)).toEqual({ theme: "newyear", key: "newyear-2027" });
    expect(on(2027, 1, 3)).toEqual({ theme: "newyear", key: "newyear-2027" });
    expect(on(2027, 1, 4)).toBeNull();
  });
  it("tết", () => {
    expect(on(2027, 1, 23)?.theme).toBe("tet");
    expect(on(2027, 1, 22)).toBeNull();
    expect(on(2027, 2, 11)).toEqual({ theme: "tet", key: "tet-2027" });
    expect(on(2027, 2, 12)).toBeNull();
  });
  it("mid-autumn and children's day", () => {
    expect(on(2026, 9, 20)?.theme).toBe("midautumn");
    expect(on(2026, 6, 1)?.theme).toBe("childrensday");
    expect(on(2026, 7, 1)).toBeNull();
  });
});

describe("activeTheme", () => {
  const xmas = new Date(2026, 11, 15);
  it("switches by itself and back", () => {
    expect(activeTheme({ theme: "ocean", seasonal: true, skipSeason: null }, xmas).theme.id).toBe("christmas");
    expect(activeTheme({ theme: "ocean", seasonal: true, skipSeason: null }, new Date(2026, 6, 1)).theme.id).toBe("ocean");
  });
  it("respects the parent's choice", () => {
    expect(activeTheme({ theme: "ocean", seasonal: false, skipSeason: null }, xmas).theme.id).toBe("ocean");
    expect(activeTheme({ theme: "ocean", seasonal: true, skipSeason: "christmas-2026" }, xmas).theme.id).toBe("ocean");
    // Skipping Christmas does not skip New Year.
    expect(activeTheme({ theme: "ocean", seasonal: true, skipSeason: "christmas-2026" }, new Date(2026, 11, 30)).theme.id).toBe("newyear");
  });
  it("uses the parent's pick on the server", () => {
    expect(activeTheme({ theme: "garden", seasonal: true, skipSeason: null }, null).theme.id).toBe("garden");
  });
});
