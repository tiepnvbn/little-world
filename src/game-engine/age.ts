import type { AgeGroup } from "./types";

/**
 * The child's month and year of birth. With it the age group follows the
 * child: a child born in March 2023 is in the 3-year-old group from March
 * 2026, and moves to the 4-year-old group in March 2027 without a parent
 * changing anything. Only the month is kept, never the day.
 */
export interface BirthMonth {
  year: number;
  /** 1–12. */
  month: number;
}

/** Whole months between the birth month and `now`'s month (0 or more). */
export function monthsOld(b: BirthMonth, now: Date): number {
  return Math.max(0, (now.getFullYear() - b.year) * 12 + (now.getMonth() + 1 - b.month));
}

/**
 * Age group from completed years (tuổi tròn), the way the preschool curriculum
 * groups children: 24–36 months is the 2 group, 3–4 years the 3 group, and so
 * on. Younger than 2 plays in the 2 group, 5 and older in the 5+ group.
 */
export function ageGroupFromBirth(b: BirthMonth, now: Date): AgeGroup {
  return Math.max(2, Math.min(5, Math.floor(monthsOld(b, now) / 12))) as AgeGroup;
}

/** "3 tuổi 4 tháng", "2 tuổi", "18 tháng". */
export function ageText(b: BirthMonth, now: Date): string {
  const m = monthsOld(b, now);
  const y = Math.floor(m / 12);
  if (y === 0) return `${m} tháng`;
  return m % 12 ? `${y} tuổi ${m % 12} tháng` : `${y} tuổi`;
}

/** A sensible birth month: month 1–12, not in the future, at most 8 years ago. */
export function isValidBirth(b: unknown, now: Date): b is BirthMonth {
  if (!b || typeof b !== "object") return false;
  const { year, month } = b as BirthMonth;
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return false;
  const thisYear = now.getFullYear();
  if (year < thisYear - 8) return false;
  return year < thisYear || (year === thisYear && month <= now.getMonth() + 1);
}

/** Years offered in the birth picker, newest first. */
export function birthYears(now: Date): number[] {
  const y = now.getFullYear();
  return Array.from({ length: 8 }, (_, i) => y - i);
}
