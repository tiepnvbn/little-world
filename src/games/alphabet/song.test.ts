import { describe, expect, it } from "vitest";
import SONG from "./song.json";
import { LETTERS } from "./letters";
import { songLetterAt } from "./AbcBoard";

describe("ABC song", () => {
  it("sings every letter once, in order", () => {
    expect(SONG.letters.map((l) => l.letter)).toEqual(LETTERS.map((l) => l.id));
  });

  it("knows which letter is being sung", () => {
    const [a, b] = SONG.letters;
    expect(songLetterAt(0)).toBeNull();
    expect(songLetterAt(a.at + 0.1)).toBe("A");
    expect(songLetterAt(b.at)).toBe("B");
    expect(songLetterAt(SONG.duration)).toBeNull();
  });
});
