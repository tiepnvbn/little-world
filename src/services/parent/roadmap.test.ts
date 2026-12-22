import { beforeEach, describe, expect, it, vi } from "vitest";
import { advanceTrip, getTrip, isBreakStop, lessonStopIndex, startTrip, tripStars } from "@/game-engine/trip";
import { LESSON_COUNT, WEEK_COUNT } from "@/games/path/plan";
import { lessonStops } from "@/games/path/lesson";
import { EMPTY_ROADMAP, clearRoadmap, getRoadmap, goToWeek, lessonState, markLessonDone, openLesson, openOneMore, roadmapShown, saveCheck, saveTest, weekProgress, withDone } from "./roadmap";

const child = "test-child";
const day = (n: number) => new Date(2027, 0, n, 18);

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  });
  clearRoadmap(child);
});

describe("one new lesson a day", () => {
  it("opens the next lesson the day after, however long the break was", () => {
    const s = withDone(EMPTY_ROADMAP, 1, "2027-01-04");
    expect(s.next).toBe(2);
    expect(lessonState(s, 1, "2027-01-04")).toBe("done");
    expect(lessonState(s, 2, "2027-01-04")).toBe("tomorrow");
    expect(lessonState(s, 2, "2027-01-05")).toBe("open");
    expect(lessonState(s, 2, "2027-02-20")).toBe("open");
    expect(lessonState(s, 3, "2027-02-20")).toBe("later");
  });

  it("lets a parent open one more, and only one", () => {
    markLessonDone(child, 1, day(4));
    openOneMore(child, day(4));
    expect(lessonState(getRoadmap(child), 2, "2027-01-04")).toBe("open");
    markLessonDone(child, 2, day(4));
    expect(lessonState(getRoadmap(child), 3, "2027-01-04")).toBe("tomorrow");
  });

  it("does not count an old lesson played again as today's", () => {
    markLessonDone(child, 1, day(4));
    markLessonDone(child, 1, day(5));
    expect(getRoadmap(child).next).toBe(2);
    expect(lessonState(getRoadmap(child), 2, "2027-01-05")).toBe("open");
  });

  it("ends after the last lesson", () => {
    const s = withDone({ ...EMPTY_ROADMAP, next: LESSON_COUNT }, LESSON_COUNT, "2027-03-27");
    expect(s.next).toBe(LESSON_COUNT + 1);
  });
});

describe("parents", () => {
  it("move the child to another week; lessons from there on are open again, results stay", () => {
    for (let l = 1; l <= 8; l++) markLessonDone(child, l, day(l));
    saveCheck(child, 1, { day: "2027-01-06", right: 7, total: 10, areas: {} });
    goToWeek(child, 2, day(9));
    const s = getRoadmap(child);
    expect(s.next).toBe(7);
    expect(Object.keys(s.done)).toHaveLength(6);
    expect(s.checks[1].right).toBe(7);
    expect(lessonState(s, 7, "2027-01-09")).toBe("open");
    const weeks = weekProgress(s);
    expect(weeks).toHaveLength(WEEK_COUNT);
    expect(weeks.slice(0, 2).map((w) => w.done)).toEqual([6, 0]);
  });

  it("see the first result of a test, not a later try", () => {
    saveTest(child, "start", { day: "2027-01-04", right: 4, total: 10, areas: {} });
    saveTest(child, "start", { day: "2027-01-20", right: 9, total: 10, areas: {} });
    expect(getRoadmap(child).tests.start?.right).toBe(4);
  });

  it("find it on the home screen from five, at four when they ask, never in English mode", () => {
    expect(roadmapShown(EMPTY_ROADMAP, 5, "vi")).toBe(true);
    expect(roadmapShown(EMPTY_ROADMAP, 5, "en")).toBe(false);
    expect(roadmapShown(EMPTY_ROADMAP, 4, "vi")).toBe(false);
    expect(roadmapShown({ ...EMPTY_ROADMAP, on: true }, 4, "vi")).toBe(true);
    expect(roadmapShown({ ...EMPTY_ROADMAP, on: true }, 3, "vi")).toBe(false);
  });
});

describe("the lesson's own ride", () => {
  it("goes on where the child stopped, even the next day, and leaves the train alone", () => {
    startTrip(child, [{ id: "pattern", href: "/games/pattern" }], day(4));
    const first = openLesson(child, 1, day(4));
    expect(first.href).toBe(`/games/${first.id}?lesson=1&step=0`);
    tripStars(child, 0, 3, "lesson");
    const second = advanceTrip(child, 0, "lesson")!;
    expect(openLesson(child, 1, day(5))).toEqual(second);
    expect(getTrip(child)?.at).toBe(0);
    expect(getTrip(child)?.stops).toHaveLength(1);
  });

  it("starts over when a finished lesson is opened again", () => {
    openLesson(child, 1, day(4));
    const n = getTrip(child, "lesson")!.stops.length;
    for (let i = 0; i < n; i++) advanceTrip(child, i, "lesson");
    markLessonDone(child, 1, day(4));
    expect(openLesson(child, 1, day(4)).href).toContain("step=0");
  });

  it("has one break in each lesson of days one to five, none on story day", () => {
    for (let l = 1; l <= LESSON_COUNT; l++) expect(lessonStops(l).filter((s) => isBreakStop(s.id)).length, `lesson ${l}`).toBe(l % 6 === 0 ? 0 : 1);
  });

  it("is only played from its own address", () => {
    const step = openLesson(child, 1, day(4));
    const t = getTrip(child, "lesson");
    expect(lessonStopIndex(t, step.id, { lesson: 1, step: 0 })).toBe(0);
    expect(lessonStopIndex(t, step.id, { lesson: 1, step: 2 })).toBe(-1);
    expect(lessonStopIndex(t, step.id, { lesson: 2, step: 0 })).toBe(-1);
    expect(lessonStopIndex(t, step.id, null)).toBe(-1);
  });
});
