import { describe, expect, it } from "vitest";
import { dayKey, secondsLeft, weekReport, withBonus, withLearned, withPlayTime, type ActivityLog } from "./activity";

const at = (s: string) => new Date(`${s}T10:00:00`);

describe("activity log", () => {
  it("adds play time per day and per game", () => {
    let log: ActivityLog = {};
    log = withPlayTime(log, "counting", 90, at("2026-12-15"));
    log = withPlayTime(log, "counting", 30, at("2026-12-15"));
    log = withPlayTime(log, "abc", 60, at("2026-12-15"));
    expect(log["2026-12-15"].seconds).toBe(180);
    expect(log["2026-12-15"].games).toEqual({ counting: 120, abc: 60 });
  });

  it("keeps only four weeks", () => {
    let log: ActivityLog = {};
    log = withPlayTime(log, "abc", 60, at("2026-11-01"));
    log = withPlayTime(log, "abc", 60, at("2026-12-15"));
    expect(Object.keys(log)).toEqual(["2026-12-15"]);
  });

  it("records each word and letter once a day, ignoring other details", () => {
    let log: ActivityLog = {};
    const now = at("2026-12-15");
    log = withLearned(log, { word: "apple" }, now);
    log = withLearned(log, { word: "apple" }, now);
    log = withLearned(log, { item: "milk" }, now);
    log = withLearned(log, { letter: "a" }, now);
    log = withLearned(log, { color: "red" }, now);
    expect(log[dayKey(now)].words).toEqual(["apple", "milk"]);
    expect(log[dayKey(now)].letters).toEqual(["a"]);
  });

  it("reports the last seven days and which words are new", () => {
    let log: ActivityLog = {};
    log = withLearned(log, { word: "apple" }, at("2026-12-01"));
    log = withPlayTime(log, "abc", 120, at("2026-12-10"));
    log = withLearned(log, { word: "apple" }, at("2026-12-12"));
    log = withLearned(log, { word: "duck" }, at("2026-12-14"));
    log = withPlayTime(log, "park", 300, at("2026-12-15"));
    const r = weekReport(log, at("2026-12-15"));
    expect(r.days.map((d) => d.key)).toEqual(["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15"]);
    expect(r.totalSeconds).toBe(420);
    expect(r.activeDays).toBe(2);
    expect(r.games[0]).toEqual({ gameId: "park", seconds: 300 });
    expect(r.words).toEqual(["apple", "duck"]);
    expect(r.newWords).toEqual(["duck"]);
  });

  it("counts the daily limit with a parent's bonus", () => {
    const now = at("2026-12-15");
    let log: ActivityLog = withPlayTime({}, "abc", 20 * 60, now);
    expect(secondsLeft(log, 0, now)).toBe(Infinity);
    expect(secondsLeft(log, 20, now)).toBe(0);
    log = withBonus(log, 600, now);
    expect(secondsLeft(log, 20, now)).toBe(600);
  });
});

describe("recent words", () => {
  it("lists words of the last days, most recent first", async () => {
    const { recentWords } = await import("./activity");
    let log: ActivityLog = {};
    log = withLearned(log, { word: "apple" }, at("2026-12-01"));
    log = withLearned(log, { word: "duck" }, at("2026-12-10"));
    log = withLearned(log, { word: "eggs" }, at("2026-12-15"));
    expect(recentWords(log, 14, at("2026-12-15"))).toEqual(["eggs", "duck"]);
  });
});
