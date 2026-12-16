import { describe, expect, it } from "vitest";
import { ageGroupFromBirth, ageText, isValidBirth, monthsOld } from "./age";

const at = (y: number, m: number) => new Date(y, m - 1, 15);

describe("birth month", () => {
  it("counts whole months", () => {
    expect(monthsOld({ year: 2023, month: 3 }, at(2026, 3))).toBe(36);
    expect(monthsOld({ year: 2023, month: 3 }, at(2026, 2))).toBe(35);
    expect(monthsOld({ year: 2026, month: 12 }, at(2026, 11))).toBe(0);
  });

  it("moves up a group on the birthday month", () => {
    const b = { year: 2023, month: 3 };
    expect(ageGroupFromBirth(b, at(2026, 2))).toBe(2);
    expect(ageGroupFromBirth(b, at(2026, 3))).toBe(3);
    expect(ageGroupFromBirth(b, at(2027, 3))).toBe(4);
  });

  it("keeps to the 2 and 5+ groups at the ends", () => {
    expect(ageGroupFromBirth({ year: 2025, month: 6 }, at(2026, 12))).toBe(2);
    expect(ageGroupFromBirth({ year: 2019, month: 1 }, at(2026, 12))).toBe(5);
  });

  it("reads the age aloud-friendly", () => {
    expect(ageText({ year: 2023, month: 8 }, at(2026, 12))).toBe("3 tuổi 4 tháng");
    expect(ageText({ year: 2024, month: 12 }, at(2026, 12))).toBe("2 tuổi");
    expect(ageText({ year: 2025, month: 6 }, at(2026, 12))).toBe("1 tuổi 6 tháng");
  });

  it("rejects future or odd months", () => {
    const now = at(2026, 12);
    expect(isValidBirth({ year: 2026, month: 12 }, now)).toBe(true);
    expect(isValidBirth({ year: 2027, month: 1 }, now)).toBe(false);
    expect(isValidBirth({ year: 2023, month: 13 }, now)).toBe(false);
    expect(isValidBirth({ year: 2010, month: 1 }, now)).toBe(false);
    expect(isValidBirth(null, now)).toBe(false);
  });
});
