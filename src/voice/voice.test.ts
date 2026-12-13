import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allNamePhrases, allPhrases, clipId, P } from "./phrases";
import { knownNickname } from "./names";
import { EN_LESSON_PHRASES, EN_NAME_PHRASES, EN_PHRASES, EN_VOICES, NAME_PHRASES, PHRASES, VOICES, type VoiceGender } from "./catalog";
import { allEnglishLessonPhrases, allEnglishNamePhrases, allEnglishPhrases, E } from "./phrases-en";
import { talk } from "./speech";
import { LETTERS } from "@/games/alphabet/letters";
import { OBJECTS } from "@/games/color-matching/data";

const root = join(__dirname, "..", "..");
const generated = join(__dirname, "phrases.generated.json");

describe("voice phrases", () => {
  const phrases = allPhrases();
  const names = allNamePhrases();
  const english = allEnglishPhrases();
  const enLessons = allEnglishLessonPhrases();
  const enNames = allEnglishNamePhrases();
  const allEnglish = [...english, ...enNames];
  const everything = [...phrases, ...names];

  it("phrase list is up to date (run `npm run voice:phrases` after changing phrases)", () => {
    if (process.env.UPDATE_VOICE_PHRASES === "1") {
      writeFileSync(generated, JSON.stringify({ phrases, names, en: english, enLessons, enNames }, null, 2) + "\n");
    }
    const onDisk = JSON.parse(readFileSync(generated, "utf8"));
    expect(onDisk).toEqual({ phrases, names, en: english, enLessons, enNames });
    if (process.env.UPDATE_VOICE_PHRASES !== "1") {
      expect(PHRASES).toEqual(phrases);
      expect(NAME_PHRASES).toEqual(names);
      expect(EN_PHRASES).toEqual(english);
      expect(EN_LESSON_PHRASES).toEqual(enLessons);
      expect(EN_NAME_PHRASES).toEqual(enNames);
      expect(enLessons.every((p) => english.includes(p))).toBe(true);
    }
  });

  it("clip ids never collide", () => {
    const ids = everything.map(clipId);
    expect(new Set(ids).size).toBe(ids.length);
    const enIds = allEnglish.map(clipId);
    expect(new Set(enIds).size).toBe(enIds.length);
  });

  it("every line a game can say in any language mode is recorded", () => {
    const known = { vi: new Set(everything), en: new Set(english) };
    for (const mode of ["vi", "en", "bi"] as const) {
      const t = talk(mode);
      const lines = [
        t.greeting, t.sample, t.gameDone, t.countWrong, t.puzzleIntro, t.puzzleDone, t.drawIntro, t.abcIntro, t.abcDone,
        t.partIntro, t.pieceIntro, t.fits, t.notFit,
        ...OBJECTS.flatMap((o) => [t.halvesPrompt(o), t.halvesCorrect(o)]),
        ...LETTERS.flatMap((l) => [t.letterTap(l), t.findPrompt(l), t.findCorrect(l), t.findWrong(l)]),
      ].flat();
      for (const part of lines) {
        if (typeof part === "string") expect(known.vi.has(part), part).toBe(true);
        else if (!(part instanceof Blob)) expect(known[part.lang].has(part.text), part.text).toBe(true);
      }
    }
  });

  it("spells letters with phoneme markers, never a bare letter", () => {
    expect(E.letterExample(LETTERS[0])).toBe("{name:A} is for apple!");
    expect(E.letterExample(LETTERS.find((l) => l.id === "X")!)).toBe("Fox ends with {name:X}!");
    expect(english).toContain("{name:A}. {sound:A}, {sound:A}, apple!");
  });

  it("covers dynamic lines", () => {
    expect(phrases).toContain(P.addPrompt("quả táo", 5, 5));
    expect(phrases).toContain(P.colorPrompt("đỏ", "quả táo"));
    expect(phrases).toContain(P.number(10));
    expect(names).toContain(P.helloName("Chip"));
  });

  it("matches nicknames regardless of case and spacing", () => {
    expect(knownNickname("  chip ")).toBe("Chip");
    expect(knownNickname("BÁNH  BAO")).toBe("Bánh Bao");
    expect(knownNickname("Zzz")).toBeNull();
  });

  it.each(Object.keys(EN_VOICES) as VoiceGender[])("every English phrase is recorded in the %s voice", (g) => {
    if (process.env.UPDATE_VOICE_PHRASES === "1") return;
    const dir = join(root, "public", "voice", EN_VOICES[g].dir);
    const missing = allEnglish.filter((p) => {
      const f = join(dir, `${clipId(p)}.mp3`);
      return !existsSync(f) || statSync(f).size < 500;
    });
    expect(missing, "run `npm run voice:generate:en` (see scripts/voice/README.md)").toEqual([]);
  });

  it.each(Object.keys(VOICES) as VoiceGender[])("every phrase is recorded in the %s voice", (g) => {
    if (process.env.UPDATE_VOICE_PHRASES === "1") return;
    const dir = join(root, "public", "voice", VOICES[g].dir);
    const missing = everything.filter((p) => {
      const f = join(dir, `${clipId(p)}.mp3`);
      return !existsSync(f) || statSync(f).size < 500;
    });
    expect(missing, "run `npm run voice:generate` (see scripts/voice/README.md)").toEqual([]);
  });
});

describe("greeting", () => {
  it("uses the built-in name clip for listed nicknames", async () => {
    const { greetingParts } = await import("./greeting");
    expect(greetingParts("chip", null)).toEqual([P.helloName("Chip")]);
    expect(greetingParts("Xyz", null)).toEqual([P.greeting]);
  });
  it("prefers a parent's recording made for the current name", async () => {
    const { greetingParts } = await import("./greeting");
    const blob = new Blob(["x"]);
    expect(greetingParts("Xyz", { name: "xyz", blob })).toEqual([P.hello, blob, P.greetingRest]);
    // Renamed since recording: fall back.
    expect(greetingParts("Chip", { name: "xyz", blob })).toEqual([P.helloName("Chip")]);
  });
});
