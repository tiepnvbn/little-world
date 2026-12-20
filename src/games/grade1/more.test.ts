import { describe, expect, it } from "vitest";
import { moreGrade1Lines, readRounds, readWord, sumRounds, SUM_TEXT, READ_TEXT } from "./more";

describe("read words", () => {
  it("asks words with a picture; options are distinct and include the answer", () => {
    for (const level of [4, 5] as const)
      for (let k = 0; k < 30; k++)
        for (const r of readRounds(level)) {
          expect(readWord(r.word)).toBeTruthy();
          expect(r.options).toContain(r.answer);
          expect(new Set(r.options).size).toBe(r.options.length);
        }
  });
});

describe("add and take away", () => {
  it("stays within 5 at four and 10 at five, answers among the options", () => {
    for (const level of [4, 5] as const)
      for (let k = 0; k < 50; k++)
        for (const r of sumRounds(level)) {
          const n = r.op === "+" ? r.a + r.b : r.a - r.b;
          expect(String(n)).toBe(r.answer);
          expect(n).toBeLessThanOrEqual(level === 4 ? 5 : 10);
          expect(n).toBeGreaterThanOrEqual(1);
          if (level === 4) expect(r.op).toBe("+");
          expect(r.options).toContain(r.answer);
        }
  });

  it("every line it can say is in the voice list", () => {
    const lines = new Set(moreGrade1Lines());
    for (const level of [4, 5] as const)
      for (let k = 0; k < 50; k++) {
        for (const r of sumRounds(level)) {
          expect(lines.has(SUM_TEXT.ask(r.a, r.b, r.op))).toBe(true);
          expect(lines.has(SUM_TEXT.right(Number(r.answer)))).toBe(true);
        }
        for (const r of readRounds(level)) for (const o of r.options) if (o !== r.answer) expect(lines.has(READ_TEXT.wrong(o))).toBe(true);
      }
  });
});
