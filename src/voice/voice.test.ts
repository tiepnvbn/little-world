import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { ANIMALS } from "@/games/animal-sounds/data";
import { FEELINGS, SITUATIONS } from "@/games/feelings/data";
import { DOT_SHAPES } from "@/games/dots/shapes";
import { PAIRS } from "@/games/pairs/data";
import { SEQ_STORIES } from "@/games/sequence/data";
import { WEATHERS } from "@/games/weather/data";
import { FRIENDS, SPOTS } from "@/games/position/data";
import { TOOLS } from "@/games/riddle/data";
import { DEEDS } from "@/games/safety/data";
import { MOVES } from "@/games/bear-says/data";
import { SORT_SETS } from "@/games/sorting/data";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allNamePhrases, allPhrases, clipId, P } from "./phrases";
import { knownNickname } from "./names";
import { EN_LESSON_PHRASES, EN_NAME_PHRASES, EN_PHRASES, EN_VOICES, NAME_PHRASES, PHRASES, VOICES, type VoiceGender } from "./catalog";
import { allEnglishLessonPhrases, allEnglishNamePhrases, allEnglishPhrases, E } from "./phrases-en";
import { talk } from "./speech";
import { LETTERS } from "@/games/alphabet/letters";
import { OBJECTS } from "@/games/color-matching/data";
import { PLACES } from "@/game-engine/world";
import { FIND_TOPICS, VOCAB_TOPICS } from "@/games/vocab/words";
import { SHOP_ITEMS, shopWord, TALK } from "@/games/roleplay/shop/script";
import { DAY_SCRIPTS } from "@/games/roleplay/day/scripts";
import { scriptWord } from "@/games/roleplay/day/script";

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
        t.greeting, t.sample, t.gameDone, t.stageClear, t.stagesAll, t.albumIntro, t.countWrong, t.puzzleIntro, t.puzzleDone, t.drawIntro, t.abcIntro, t.abcDone,
        t.partIntro, t.pieceIntro, t.fits, t.notFit, t.bodyIntro, t.bodyDone, t.homeIntro, t.homeDone, t.marketIntro, t.marketDone, t.schoolIntro, t.schoolDone, t.parkIntro, t.parkDone, t.doctorIntro, t.doctorDone,
        ...VOCAB_TOPICS.flatMap((topic) => topic.words.map((w) => t.vocabTap(w))),
        t.vocabFindIntro, t.vocabFindDone, t.placeSoon, t.placeLocked, t.restTime, ...PLACES.map((pl) => t.placeTitle(pl)), t.dayIntro, t.schoolDayIntro, t.parkDayIntro, t.doctorDayIntro,
        ...DAY_SCRIPTS.flatMap((s) => [
          t.guide(s.hello),
          t.guide(s.bye),
          ...s.steps.map((d) => t.dayStep(d, scriptWord(s, d.word))),
          ...[...s.replies.hello, ...s.replies.bye].map((r) => t.kidSays(r.text, "male")),
        ]),
        ...FIND_TOPICS.flatMap((topic) => topic.words.flatMap((w) => [t.vocabFind(w), t.vocabFound(w), t.vocabNotThis(w)])),
        t.shopPick, t.shopWalk, t.shopGotAll, t.shopReplyHint, t.shopPayHint, t.shopDone,
        ...SHOP_ITEMS.flatMap((i) => [t.shopIntro([shopWord(i.id)]), t.shopNotNeeded(shopWord(i.id)), t.scanned(shopWord(i.id), "male")]),
        ...[2, 3].flatMap((n) => TALK.map((step) => t.cashier(step.cashier, n, "male"))),
        ...(["bagYes", "bagNo"] as const).map((l) => t.cashier(l, 2, "female")),
        ...TALK.flatMap((step) => ("replies" in step ? step.replies.map((r) => t.reply(r.id, "female")) : [])),
        ...OBJECTS.flatMap((o) => [t.halvesPrompt(o), t.halvesCorrect(o)]),
        t.memoryIntro, t.patternIntro, t.patternRight, t.patternWrong, t.shadowIntro, t.shadowWrong, t.sortWrong, t.traceIntro, t.posWrong, ...FRIENDS.flatMap((f) => SPOTS.flatMap((sp) => [t.posAsk(f.thing, sp, f.holder), t.posRight(f.thing, sp, f.holder)])), t.riddleWrong, ...TOOLS.flatMap((x) => [t.riddleAsk(x), t.riddleRight(x)]), t.safetyIntro, t.safetyWrong, ...DEEDS.flatMap((d) => [t.safetyAsk(d), t.safetyRight(d)]), t.bearIntro(false), t.bearIntro(true), t.bearGood, t.bearTrickRight, t.bearTrickWrong, t.bearNotTrick, ...MOVES.flatMap((m) => [t.bearSays(m), t.bunnySays(m)]), t.weatherWrong, ...WEATHERS.flatMap((w) => [t.weatherAsk(w), t.weatherAskAll(w), ...w.items.map((i) => t.weatherRight(i))]), t.seqIntro, t.seqWrong, ...SEQ_STORIES.flatMap((st) => [t.seqStory(st), ...st.steps.map((s) => t.seqStep(s))]), ...PAIRS.flatMap((p) => [t.pairsAsk(p), t.pairsRight(p)]), t.dotsIntro, ...DOT_SHAPES.map((s) => t.dotsReveal(s)), t.xyloIntro, ...FEELINGS.flatMap((f) => [t.feelFind(f), t.feelRight(f), t.feelWrong(f)]), ...SITUATIONS.map((s) => t.feelStory(s)), t.compareBig, t.compareSmall, t.compareOrder, t.compareMore, t.compareFewer, t.compareRight, t.oddIntro, t.oddWrong, ...Array.from({ length: 10 }, (_, n) => [...t.traceNumber(n), ...t.traceNumberDone(n)]), ...SORT_SETS.flatMap((s) => [t.sortIntro(s), ...s.groups.flatMap((g) => g.items.flatMap((i) => [t.sortItem(i), t.sortRight(i, g)]))]), ...ANIMALS.map((a) => t.shadowRight(a)), ...ANIMALS.map((a) => t.memoryMatch(a)),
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
    expect(english).toContain("{name:A}. apple!");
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
