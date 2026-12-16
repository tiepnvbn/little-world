import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { PLACE_PICTURES } from "@/games/shared/placePictures";
import { buildBoards, cardFace, memoryConfig, memoryStars } from "./logic";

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

  it("uses the place words the child met on the last board, when there are enough", () => {
    const cfg = memoryConfig(4);
    const met = PLACE_PICTURES.slice(0, cfg.pairs);
    const boards = buildBoards(cfg, Math.random, met);
    expect(boards[0].cards.every((c) => cardFace(c).kind === "animal")).toBe(true);
    const last = boards[boards.length - 1].cards;
    expect(last.every((c) => cardFace(c).kind === "word")).toBe(true);
    expect(new Set(last.map((c) => cardFace(c).emoji))).toEqual(new Set(met.map((p) => p.emoji)));
    // Too few met words: animals only.
    expect(buildBoards(cfg, Math.random, met.slice(1)).every((b) => b.cards.every((c) => cardFace(c).kind === "animal"))).toBe(true);
  });
});
