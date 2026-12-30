import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { LESSON_COUNT, PIC_WORDS, UNITS, WEEKS, knownAt, lessonPlace, readable } from "./plan";
import { parseSyllable, soundKey, spellOut } from "./syllable";
import { cardsFor, isVowel, STEP_IDS, type StepId } from "./cards";
import { STROKES, keyword, pathLines } from "./text";
import { pathGlyph } from "./glyphs";
import { lessonStops } from "./lesson";

describe("syllables", () => {
  it("takes syllables apart and spells them like first grade", () => {
    expect(parseSyllable("nghỉ")).toMatchObject({ onset: "ngh", rime: "i", tone: "hoi", base: "nghi" });
    expect(parseSyllable("quà")).toMatchObject({ onset: "qu", rime: "a" });
    expect(parseSyllable("giỏ")).toMatchObject({ onset: "gi", rime: "o" });
    expect(parseSyllable("ong")).toMatchObject({ onset: "", rime: "ong" });
    expect(parseSyllable("đếm")).toMatchObject({ onset: "đ", rime: "êm", tone: "sac" });
    expect(spellOut("bàn")).toBe("bờ an ban, huyền bàn");
    expect(spellOut("ba")).toBe("bờ a ba");
    expect(spellOut("hát")).toBe("hờ át hát, sắc hát");
    expect(spellOut("học")).toBe("hờ óc hóc, nặng học");
    expect(spellOut("ốc")).toBe("ốc");
    expect(spellOut("áo")).toBe("ao, sắc áo");
    // By its sound, not by its name (ích xì).
    expect(spellOut("xe")).toBe("xờ e xe");
  });
});

describe("the twelve weeks", () => {
  it("has 60 days of new things and 12 stories", () => {
    expect(UNITS).toHaveLength(60);
    expect(WEEKS).toHaveLength(12);
    expect(LESSON_COUNT).toBe(72);
    expect(lessonPlace(72)).toMatchObject({ week: 12, day: 6, unit: null, lastUnit: 60 });
    expect(lessonPlace(7)).toMatchObject({ week: 2, day: 1, lastUnit: 6 });
  });

  it("only asks the child to read what was taught by that day", () => {
    const bad: string[] = [];
    for (const u of UNITS) {
      const k = knownAt(u.n);
      for (const t of [...u.build, ...(u.sentence ? [u.sentence] : [])]) if (!readable(t, k)) bad.push(`${u.n}: ${t}`);
    }
    WEEKS.forEach((w) => w.story.pages.forEach((p) => !readable(p.text, knownAt(w.n * 5)) && bad.push(`week ${w.n}: ${p.text}`)));
    expect(bad).toEqual([]);
    // Every picture word can be read by the end.
    expect(PIC_WORDS.filter((w) => !readable(w.word, knownAt(60))).map((w) => w.word)).toEqual([]);
  });

  it("teaches each sound once, with a word that holds it", () => {
    const all = UNITS.flatMap((u) => u.graphemes);
    expect(new Set(all).size).toBe(all.length);
    for (const u of UNITS)
      for (const g of u.graphemes.filter((x) => x.length > 1)) {
        const s = parseSyllable(keyword(g).written);
        expect([s.onset, s.rime], g).toContain(g);
      }
    // A letter's word shows the letter ("quả", not "táo", for q).
    for (const g of all.filter((x) => x.length === 1)) expect(parseSyllable(keyword(g).written).base, g).toContain(g);
    // All 29 letters.
    expect(all.filter((g) => g.length === 1)).toHaveLength(29);
  });

  it("can draw everything there is to trace", () => {
    for (const u of UNITS) {
      expect(u.trace.length).toBeGreaterThanOrEqual(3);
      for (const id of u.trace) {
        if (id.startsWith("~")) expect(STROKES[id], id).toBeTruthy();
        const g = pathGlyph(id);
        for (const s of g.strokes) {
          expect(s.length, id).toBeGreaterThan(5);
          s.forEach(([x, y], i) => {
            expect(x >= 8 && x <= 92 && y >= 5 && y <= 115, `${id} ${x},${y}`).toBe(true);
            if (i) expect(Math.hypot(x - s[i - 1][0], y - s[i - 1][1]), id).toBeLessThan(3.2);
          });
        }
      }
    }
  });
});

describe("cards", () => {
  const cardSteps = STEP_IDS.filter((s): s is Exclude<StepId, "path-write"> => s !== "path-write");
  it("asks fair questions, all of them recorded", () => {
    const lines = new Set(pathLines());
    const missing = new Set<string>();
    for (let lesson = 1; lesson <= LESSON_COUNT; lesson++) {
      const ids = new Set(lessonStops(lesson).map((s) => s.id));
      for (const step of cardSteps) {
        if (!ids.has(step)) continue;
        for (let seed = 0; seed < 12; seed++) {
          const cards = cardsFor(step, lesson, null, seeded(lesson * 100 + seed));
          expect(cards.length, `${step} ${lesson}`).toBeGreaterThanOrEqual(3);
          for (const c of cards) {
            const said = c.k === "pick" ? [...c.say, ...c.right, c.wrong, ...(c.here ? [c.here] : [])] : c.k === "teach" ? c.say : [];
            for (const s of said) if (!lines.has(s) && !known(s)) missing.add(s);
            if (c.k === "pick") {
              const at = `${step} ${lesson} ${JSON.stringify(c)}`;
              expect(c.options, at).toContain(c.answer);
              // One try only: a miss is always told what the answer was.
              if (step === "path-check" || step === "path-test") expect(c.here, at).toBeTruthy();
              expect(new Set(c.options).size, at).toBe(c.options.length);
              expect(c.options.length, at).toBeGreaterThanOrEqual(2);
              // Heard questions never have two answers that sound alike.
              if (c.say[0].startsWith("Bé nghe nhé") && c.show == null) expect(new Set(c.options.map(soundKey)).size, at).toBe(c.options.length);
            }
            if (c.k === "build") {
              for (const p of c.pieces) expect(c.tiles).toContain(p);
              expect(new Set(c.tiles).size, JSON.stringify(c)).toBe(c.tiles.length);
              expect(c.tiles.length).toBeGreaterThanOrEqual(c.pieces.length + (lesson > 4 ? 1 : 0));
              expect(c.pieces.some(isVowel)).toBe(true);
            }
          }
        }
      }
    }
    expect([...missing]).toEqual([]);
    // Every lesson twelve times over: slow on a busy machine.
  }, 30_000);

  it("has fair questions for every lesson when the review is opened by its address", () => {
    // Lessons 1 and 2 leave the review out, but /games/path-review opens it at lesson 1.
    const lines = new Set(pathLines());
    for (let lesson = 1; lesson <= LESSON_COUNT; lesson++) {
      const cards = cardsFor("path-review", lesson, null, seeded(lesson));
      expect(cards.length, `lesson ${lesson}`).toBeGreaterThanOrEqual(6);
      for (const c of cards) {
        if (c.k !== "pick") throw new Error(`lesson ${lesson}: ${c.k}`);
        const at = `lesson ${lesson} ${JSON.stringify(c)}`;
        expect(c.options, at).toContain(c.answer);
        expect(new Set(c.options).size, at).toBe(c.options.length);
        expect(c.options.length, at).toBeGreaterThanOrEqual(2);
        for (const s of [...c.say, ...c.right, c.wrong]) expect(lines.has(s) || known(s), `${at}: ${s}`).toBe(true);
      }
    }
  });

  it("never has the same answer twice running when something new is learned", () => {
    for (let lesson = 1; lesson <= LESSON_COUNT; lesson++) {
      if (!lessonStops(lesson).some((s) => s.id === "path-sound")) continue;
      for (let seed = 0; seed < 12; seed++) {
        const answers = cardsFor("path-sound", lesson, null, seeded(lesson * 100 + seed)).flatMap((c) => (c.k === "pick" ? [c.answer] : []));
        answers.forEach((a, i) => i && expect(a, `lesson ${lesson}: ${answers.join(" ")}`).not.toBe(answers[i - 1]));
        expect(new Set(answers).size, `lesson ${lesson}`).toBeGreaterThan(1);
      }
    }
  });

  it("shows how to add a tone mark before asking for one, while they are new", () => {
    for (let lesson = 3; lesson <= 22; lesson++) {
      if (!lessonStops(lesson).some((s) => s.id === "path-build") || !lessonPlace(lesson).unit) continue;
      const cards = cardsFor("path-build", lesson, null, seeded(lesson));
      expect(cards[0], `lesson ${lesson}`).toMatchObject({ k: "teach", parts: expect.any(Array) });
      for (const c of cards) if (c.k === "build" && parseSyllable(c.word).tone !== "ngang") expect(c.addTone, c.word).toBeTruthy();
    }
  });

  it("brings back what the child missed", () => {
    const state = { v: 1 as const, missed: [], skills: { vnletters: { b: { r: 0, w: 3, days: [], last: "WWW" } } } };
    for (let seed = 0; seed < 10; seed++) {
      const asked = cardsFor("path-review", 40, state, seeded(seed)).map((c) => (c.k === "pick" ? c.answer : ""));
      expect(asked).toContain("b");
    }
  });
});

/** Letter lines are recorded with the letter game. */
const known = (s: string) => /^(Bé tìm chữ|Đúng rồi! Chữ)/.test(s);
