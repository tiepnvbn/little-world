import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { buildBoards, memoryConfig, memoryStars } from "./logic";

describe("memory game", () => {
  it("puts every picture on the board exactly twice", () => {
    for (const age of AGE_GROUPS) {
      const cfg = memoryConfig(age);
      const boards = buildBoards(cfg);
      expect(boards).toHaveLength(cfg.boards);
      for (const b of boards) {
        expect(b.cards).toHaveLength(cfg.pairs * 2);
        const counts = new Map<string, number>();
        for (const c of b.cards) counts.set(c, (counts.get(c) ?? 0) + 1);
        expect([...counts.values()].every((n) => n === 2)).toBe(true);
      }
    }
  });

  it("never gives fewer than one star", () => {
    expect(memoryStars(0, 4)).toBe(3);
    expect(memoryStars(10, 4)).toBe(2);
    expect(memoryStars(99, 4)).toBe(1);
  });
});
