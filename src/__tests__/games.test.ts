import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { AGE_GROUPS } from "@/game-engine/types";
import { GAMES, sortForAge } from "@/game-engine/registry";
import { animalConfig, buildAnimalRounds } from "@/games/animal-sounds/logic";
import { buildColorRounds, colorConfig } from "@/games/color-matching/logic";
import { buildCountRounds, countConfig, makeOptions } from "@/games/counting/logic";
import { buildBoards, puzzleConfig } from "@/games/puzzles/logic";
import { floodFill } from "@/games/drawing/floodFill";
import {
  buildHalvesRounds,
  buildPieceRounds,
  buildSliceRounds,
  halvesConfig,
  objectById,
  pieceConfig,
  sliceConfig,
} from "@/games/picture-match/logic";
import { SCENES } from "@/games/picture-match/scenes";
import { sliceFrame, wedgeBox } from "@/games/picture-match/PieArt";
import { buildShoppingList, COINS_ON_HAND, listSize, MAX_LIST, shopWord, TALK } from "@/games/roleplay/shop/script";

describe("registry", () => {
  it("has the 5 MVP games and the English lessons, with unique ids", () => {
    expect(GAMES.map((g) => g.id)).toEqual(["animal-sounds", "color-matching", "counting", "shape-puzzle", "missing-part", "two-halves", "missing-piece", "memory", "pattern", "shadow", "sorting", "tracing", "odd-one", "compare", "feelings", "xylophone", "dots", "pairs", "sequence", "weather", "position", "riddle", "safety", "vn-letters", "tone-marks", "count-20", "read-words", "add-take", "stories", "speak", "episodes", "kind-choices", "sink-float", "jobs", "kitchen", "habits", "pop-bubbles", "water-flowers", "roll-ball", "comfort-friend", "peekaboo", "bring-it", "red-light", "remember", "rule-switch", "rhyme", "fair-share", "calm-down", "rhythm", "mirror-art", "bear-says", "drawing", "abc", "find-letter", "dress-up", "body-parts", "home-rooms", "home-day", "supermarket", "kindergarten", "school-day", "park", "park-day", "clinic", "doctor-visit", "shopping-trip", "words", "word-quiz", "blending", "songs"]);
    expect(GAMES.filter((g) => g.kind === "lesson").map((g) => g.id)).toEqual(["abc", "find-letter", "body-parts", "home-rooms", "home-day", "supermarket", "kindergarten", "school-day", "park", "park-day", "clinic", "doctor-visit", "shopping-trip", "words", "word-quiz", "blending", "songs"]);
  });
  it("never hides games, only reorders", () => {
    for (const age of AGE_GROUPS) expect(sortForAge(GAMES, age)).toHaveLength(GAMES.length);
  });
});

describe.each(AGE_GROUPS)("age %i", (age) => {
  it("animal rounds contain the answer once among distinct options", () => {
    const cfg = animalConfig(age);
    for (const r of buildAnimalRounds(cfg, seeded(age))) {
      expect(r.options).toHaveLength(cfg.options);
      expect(new Set(r.options).size).toBe(cfg.options);
      expect(r.options.filter((o) => o === r.answer)).toHaveLength(1);
    }
  });
  it("colour rounds include the target basket", () => {
    const cfg = colorConfig(age);
    const rounds = buildColorRounds(cfg, seeded(age));
    expect(rounds).toHaveLength(cfg.rounds);
    for (const r of rounds) {
      expect(r.baskets).toContain(r.color);
      expect(new Set(r.baskets).size).toBe(cfg.baskets);
    }
  });
  it("counting answers stay in range and appear in options", () => {
    const cfg = countConfig(age);
    for (const r of buildCountRounds(cfg, seeded(age))) {
      expect(r.answer).toBeGreaterThanOrEqual(1);
      expect(r.answer).toBeLessThanOrEqual(cfg.max);
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(r.options.length);
    }
  });
  it("missing-slice choices have distinct sizes and include the answer", () => {
    const cfg = sliceConfig(age);
    const rounds = buildSliceRounds(cfg, seeded(age));
    expect(rounds).toHaveLength(cfg.rounds);
    for (const r of rounds) {
      expect(r.options).toHaveLength(cfg.options);
      expect(new Set(r.options).size).toBe(cfg.options);
      expect(r.options.filter((n) => n === r.slices)).toHaveLength(1);
      expect(r.missing).toBeGreaterThanOrEqual(0);
      expect(r.missing).toBeLessThan(r.slices);
    }
  });
  it("two-halves choices are distinct; young kids never see two of one colour", () => {
    const cfg = halvesConfig(age);
    for (const r of buildHalvesRounds(cfg, seeded(age))) {
      expect(r.options).toHaveLength(cfg.options);
      expect(new Set(r.options).size).toBe(cfg.options);
      expect(r.options).toContain(r.object);
      if (cfg.distinctColors) expect(new Set(r.options.map((id) => objectById(id).color)).size).toBe(cfg.options);
      if (!cfg.horizontal) expect(r.split).toBe("v");
    }
  });
  it("missing-piece choices are distinct and include the missing piece once", () => {
    const cfg = pieceConfig(age);
    for (const r of buildPieceRounds(cfg, seeded(age))) {
      const alike = r.grid === 3 ? (SCENES.find((s) => s.id === r.scene)!.alike ?? []).filter((g) => g.includes(r.missing)).flat() : [];
      for (const o of r.options) if (o.scene === r.scene && o.cell !== r.missing) expect(alike).not.toContain(o.cell);
      const keys = r.options.map((p) => `${p.scene}:${p.cell}`);
      expect(keys).toHaveLength(cfg.options);
      expect(new Set(keys).size).toBe(cfg.options);
      expect(keys).toContain(`${r.scene}:${r.missing}`);
      expect(r.options.filter((p) => p.scene === r.scene)).toHaveLength(1 + cfg.samePicture);
    }
  });
  it("puzzle boards use each shape once", () => {
    for (const b of buildBoards(puzzleConfig(age), seeded(age))) {
      expect([...b.tray].sort()).toEqual([...b.slots].sort());
    }
  });
});

describe("counting options", () => {
  it("toddler range 1–3 gives small numbers", () => {
    expect(makeOptions(2, 2, 1, 3, seeded(1)).every((n) => n >= 1 && n <= 3)).toBe(true);
  });
});

describe("floodFill", () => {
  const img = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(255) }) as unknown as ImageData;
  it("fills a blank image fully", () => {
    const i = img(4, 4);
    expect(floodFill(i, null, 0, 0, [255, 0, 0])).toBe(true);
    for (let p = 0; p < 16; p++) expect(i.data[p * 4 + 1]).toBe(0);
  });
  it("stops at mask lines", () => {
    const i = img(5, 1);
    const mask = new Uint8ClampedArray(5 * 4);
    mask[2 * 4 + 3] = 255; // wall at x=2
    floodFill(i, mask, 0, 0, [0, 0, 255]);
    expect(i.data[0]).toBe(0); // x=0 filled
    expect(i.data[4 * 4]).toBe(255); // x=4 untouched
  });
});

describe("alphabet", () => {
  it("has 26 letters in order, each with a picture word", async () => {
    const { LETTERS } = await import("@/games/alphabet/letters");
    expect(LETTERS.map((l) => l.id).join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    for (const l of LETTERS) expect(l.word.length).toBeGreaterThan(1);
  });
  it.each(AGE_GROUPS)("find-letter rounds for age %i contain the answer once", async (age) => {
    const { buildFindRounds, findConfig } = await import("@/games/alphabet/logic");
    const cfg = findConfig(age);
    const rounds = buildFindRounds(cfg, seeded(age));
    expect(rounds).toHaveLength(cfg.rounds);
    rounds.forEach((r, i) => {
      expect(r.options).toHaveLength(cfg.options);
      expect(new Set(r.options).size).toBe(cfg.options);
      expect(r.options.filter((o) => o === r.answer)).toHaveLength(1);
      if (i > 0) expect(r.answer).not.toBe(rounds[i - 1].answer);
    });
  });
  it("restores heard letters from saved state, ignoring junk", async () => {
    const { heardFrom } = await import("@/games/alphabet/logic");
    expect(heardFrom({ heard: ["A", "B", "zz", 3] })).toEqual(["A", "B"]);
    expect(heardFrom(null)).toEqual([]);
  });
});

describe("pie slices", () => {
  it("a quarter from 12 o'clock fills the top-right box", () => {
    const [x, y, w, h] = wedgeBox(0, 90);
    expect([x, y, w, h].map(Math.round)).toEqual([50, 4, 46, 46]);
  });
  it("the shared frame fits the biggest slice offered", () => {
    expect(sliceFrame(0, [2, 4])).toBeGreaterThan(wedgeBox(0, 180)[3]);
  });
});

describe("small letters", () => {
  it("older children get small-letter rounds at the end", async () => {
    const { buildFindRounds, findConfig } = await import("@/games/alphabet/logic");
    const rounds = buildFindRounds(findConfig(5), seeded(1));
    expect(rounds.filter((r) => r.lower)).toHaveLength(5);
    expect(rounds.slice(0, 5).some((r) => r.lower)).toBe(false);
    expect(buildFindRounds(findConfig(3), seeded(1)).some((r) => r.lower)).toBe(false);
  });
});

describe("English lessons", () => {
  it.each(AGE_GROUPS)("word quiz rounds for age %i use one topic per round", async (age) => {
    const { buildQuizRounds, quizConfig } = await import("@/games/english/logic");
    const { topicById } = await import("@/games/english/vocab");
    const cfg = quizConfig(age);
    for (const r of buildQuizRounds(cfg, seeded(age))) {
      const ids = topicById(r.topic).words.map((w) => w.id);
      expect(r.options.every((o) => ids.includes(o))).toBe(true);
      expect(new Set(r.options).size).toBe(r.options.length);
      expect(r.options).toContain(r.answer);
    }
  });
  it("blending rounds contain the answer among distinct words", async () => {
    const { blendConfig, buildBlendRounds } = await import("@/games/english/logic");
    for (const r of buildBlendRounds(blendConfig(5), seeded(3))) {
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(4);
      expect(r.answer).toMatch(/^[a-z]{3}$/);
    }
  });
  it("songs have a tune with real pitches and a syllable per note", async () => {
    const { SONGS, schedule, noteFreq } = await import("@/games/songs/songs");
    expect(noteFreq("A4")).toBeCloseTo(440);
    expect(noteFreq("C4")).toBeCloseTo(261.63, 1);
    for (const s of SONGS) {
      const { notes, length } = schedule(s);
      expect(notes.length).toBeGreaterThan(10);
      expect(length).toBeGreaterThan(5);
      for (const line of s.lines) for (const [, beats, syl] of line) expect(beats > 0 && syl.length > 0).toBe(true);
    }
  });
});

describe("shopping trip", () => {
  it("lists distinct shop items, two for little ones and three for older children", () => {
    for (const age of AGE_GROUPS) {
      const list = buildShoppingList(age, seeded(age));
      expect(list).toHaveLength(listSize(age));
      expect(new Set(list).size).toBe(list.length);
      expect(list.length).toBeLessThanOrEqual(MAX_LIST);
      for (const id of list) expect(shopWord(id)).toBeDefined();
    }
  });
  it("talk ends with a reply and always lets the child pay more coins than the price", () => {
    expect("replies" in TALK[TALK.length - 1]).toBe(true);
    expect(COINS_ON_HAND).toBeGreaterThan(MAX_LIST);
  });
});
