import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { BASES, TONES, VN_LETTERS, count20Rounds, grade1Lines, letterRounds, spell, toneRounds } from "./data";

const levels = [...AGE_GROUPS, 6] as const;

describe("ready for school", () => {
  it("has the 29 Vietnamese letters, each once", () => {
    expect(VN_LETTERS).toHaveLength(29);
    expect(new Set(VN_LETTERS.map((l) => l.id)).size).toBe(29);
  });

  it("builds rounds with the answer among distinct options", () => {
    for (const lv of levels)
      for (const r of [...letterRounds(lv), ...toneRounds(lv), ...count20Rounds(lv)]) {
        expect(r.options).toContain(r.answer);
        expect(new Set(r.options).size).toBe(r.options.length);
      }
    for (const r of count20Rounds(5)) expect(r.n).toBeGreaterThan(10);
  });

  it("spells like first grade", () => {
    expect(spell(BASES[0], TONES[2])).toBe("bờ a ba, huyền bà");
    expect(spell(BASES[0], TONES[0])).toBe("bờ a ba");
    expect(grade1Lines()).toContain("Đúng rồi! Mười, và năm nữa, là mười lăm!");
  });
});
