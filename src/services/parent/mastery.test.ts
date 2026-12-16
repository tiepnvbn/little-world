import { describe, expect, it } from "vitest";
import { EMPTY_MASTERY, answerTarget, fromEvents, isKnown, summarize, withAnswer, type MasteryState } from "./mastery";
import { SKILL_INFO } from "./skillCatalog";

const day = (d: number) => new Date(2026, 11, d, 10);

function play(s: MasteryState, game: string, answers: [boolean, Record<string, unknown>][], when: Date) {
  for (const [ok, detail] of answers) s = withAnswer(s, game, ok, detail, when);
  return s;
}

describe("answerTarget", () => {
  it("tests the asked item, not the tapped one, on a wrong answer", () => {
    expect(answerTarget("animal-sounds", false, { animal: "cat", expected: "dog" })).toEqual({ skill: "animals", item: "dog" });
    expect(answerTarget("counting", true, { answer: 4 })).toEqual({ skill: "numbers", item: "4" });
  });
  it("counts the find-it lessons and ignores tap-to-hear lessons", () => {
    expect(answerTarget("supermarket", true, { word: "apple", mode: "find" })).toEqual({ skill: "english", item: "apple" });
    expect(answerTarget("supermarket", true, { word: "apple" })).toBeNull();
    expect(answerTarget("memory", true, { item: "dog" })).toBeNull();
  });
});

describe("mastery", () => {
  it("needs three first-try answers in a row on two days", () => {
    let s = play(EMPTY_MASTERY, "animal-sounds", [[true, { animal: "dog" }], [true, { animal: "dog" }], [true, { animal: "dog" }]], day(1));
    expect(isKnown(s.skills.animals!.dog)).toBe(false);
    s = play(s, "animal-sounds", [[true, { animal: "dog" }]], day(2));
    expect(s.skills.animals!.dog.knownAt).toBe("2026-12-02");
  });

  it("does not count the right tap after a miss in the same round", () => {
    const s = play(
      EMPTY_MASTERY,
      "animal-sounds",
      [
        [false, { animal: "cat", expected: "dog" }],
        [false, { animal: "cow", expected: "dog" }],
        [true, { animal: "dog" }],
      ],
      day(1),
    );
    expect(s.skills.animals!.dog).toMatchObject({ r: 0, w: 1, last: "W" });
    expect(s.missed).toEqual([]);
  });

  it("forgets an item after two misses in a row", () => {
    let s = EMPTY_MASTERY;
    for (const d of [1, 2]) s = play(s, "color-matching", [[true, { color: "red" }], [true, { color: "red" }]], day(d));
    expect(s.skills.colors!.red.knownAt).toBeDefined();
    s = play(s, "color-matching", [[false, { color: "blue", expected: "red" }], [true, { color: "red" }]], day(3));
    s = play(s, "color-matching", [[false, { color: "blue", expected: "red" }], [true, { color: "red" }]], day(3));
    expect(s.skills.colors!.red.knownAt).toBeUndefined();
  });

  it("summarizes known, learning and this week's new items", () => {
    let s = EMPTY_MASTERY;
    for (const d of [1, 9]) s = play(s, "feelings", [[true, { feeling: "happy" }], [true, { feeling: "happy" }]], day(d));
    s = play(s, "feelings", [[false, { feeling: "sad", expected: "angry" }]], day(9));
    const [f] = summarize(s, day(10));
    expect(f).toEqual({ skill: "feelings", known: ["happy"], learning: ["angry"], newlyKnown: ["happy"] });
    expect(SKILL_INFO.feelings.label("happy").text).toBe("vui");
  });

  it("rebuilds from queued events", () => {
    const s = fromEvents([
      { gameId: "find-letter", event: "answer_correct", detail: { letter: "A" }, timestamp: day(1).toISOString() },
      { gameId: "find-letter", event: "game_completed", timestamp: day(1).toISOString() },
    ]);
    expect(s.skills.letters!.A.r).toBe(1);
  });
});
