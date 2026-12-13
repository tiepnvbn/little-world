import type { SpeechPart, Say } from "@/game-engine/audio";
import type { LangMode } from "@/i18n/lang";
import type { Animal } from "@/games/animal-sounds/data";
import type { KidColor } from "@/games/color-matching/data";
import type { ITEMS } from "@/games/counting/logic";
import type { Shape } from "@/games/puzzles/shapes";
import type { DrawTemplate } from "@/games/drawing/templates";
import type { Letter } from "@/games/alphabet/letters";
import type { Topic, Word } from "@/games/english/vocab";
import type { BlendWord } from "@/games/english/blend";
import type { Song } from "@/games/songs/songs";
import type { GameDefinition } from "@/game-engine/types";
import { P } from "./phrases";
import { E } from "./phrases-en";

/** What to say for one moment of a game, as parts played one after another. */
export type Speech = SpeechPart[];

export const en = (text: string): Say => ({ lang: "en", text });

type Item = (typeof ITEMS)[number];

/**
 * Builds the voice lines for the parent's language mode:
 * - vi: the Vietnamese line
 * - en: the English line
 * - bi: the Vietnamese line, then the key English word ("Đúng rồi! Con chó kêu gâu gâu!" + "Dog!")
 *
 * Every line here is pre-recorded (see `allPhrases` / `allEnglishPhrases`).
 */
export function talk(mode: LangMode) {
  const pick = (vi: Speech, english: Speech, bi: Speech = vi): Speech =>
    mode === "en" ? english : mode === "bi" ? bi : vi;
  /** Vietnamese line, plus an English word in bilingual mode. */
  const withWord = (vi: string, english: string, word: string): Speech =>
    pick([vi], [en(english)], [vi, en(E.word(word))]);

  return {
    mode,
    greeting: pick([P.greeting], [en(E.greeting)], [P.greeting, en(E.word("hello"))]),
    sample: pick([P.sample], [en(E.sample)]),
    gameDone: pick([P.gameDone], [en(E.gameDone)], [P.gameDone, en(E.greatJob)]),
    gameTitle: (g: GameDefinition) => pick([P.gameTitle(g.title)], [en(E.gameTitle(g.en.title))], [P.gameTitle(g.title), en(E.gameTitle(g.en.title))]),

    animalPrompt: (a: Animal, nameHint: boolean) => pick([P.animalPrompt(a, nameHint)], [en(E.animalPrompt(a, nameHint))]),
    animalCorrect: (a: Animal) => withWord(P.animalCorrect(a), E.animalCorrect(a), a.en.name),
    animalWrong: (a: Animal) => withWord(P.animalWrong(a), E.animalWrong(a), a.en.name),

    colorPrompt: (c: KidColor, object: { name: string; en: string } | null) =>
      withWord(P.colorPrompt(c.name, object?.name ?? null), E.colorPrompt(c.en, object?.en ?? null), c.en),
    colorCorrect: (c: KidColor) => withWord(P.colorCorrect(c.name), E.colorCorrect(c.en), c.en),
    colorWrong: (c: KidColor) => withWord(P.colorWrong(c.name), E.colorWrong(c.en), c.en),

    countPrompt: (item: Item) => pick([P.countPrompt(item.name)], [en(E.countPrompt(item))]),
    addPrompt: (item: Item, a: number, b: number) => pick([P.addPrompt(item.name, a, b)], [en(E.addPrompt(item, a, b))]),
    /** Counting out loud: in bilingual mode the child counts in English. */
    number: (n: number) => pick([P.number(n)], [en(E.number(n))], [en(E.number(n))]),
    countCorrect: (item: Item, n: number) =>
      pick([P.countCorrect(item.name, n)], [en(E.countCorrect(item, n))], [P.countCorrect(item.name, n), en(E.countCorrect(item, n))]),
    countWrong: pick([P.countWrong], [en(E.countWrong)]),

    puzzleIntro: pick([P.puzzleIntro], [en(E.puzzleIntro)]),
    shapeName: (s: Shape) => withWord(P.shapeName(s.name), E.shapeName(s.en), s.en),
    shapeLabel: (s: Shape) => withWord(P.shapeLabel(s.name), E.shapeName(s.en), s.en),
    puzzleDone: pick([P.puzzleDone], [en(E.puzzleDone)]),
    puzzleWrong: (s: Shape) => withWord(P.puzzleWrong(s.name), E.puzzleWrong(s.en), s.en),

    drawIntro: pick([P.drawIntro], [en(E.drawIntro)]),
    drawClearConfirm: pick([P.drawClearConfirm], [en(E.drawClearConfirm)]),
    templateName: (t: DrawTemplate) =>
      pick([P.templateName(t.name)], [en(E.templateName(t.en))], [P.templateName(t.name), en(E.templateName(t.en))]),

    partIntro: pick([P.partIntro], [en(E.partIntro)]),
    halvesPrompt: (o: { name: string; en: string }) => withWord(P.halvesPrompt(o.name), E.halvesPrompt(o.en), o.en),
    halvesCorrect: (o: { name: string; en: string }) => withWord(P.halvesCorrect(o.name), E.halvesCorrect(o.en), o.en),
    pieceIntro: pick([P.pieceIntro], [en(E.pieceIntro)]),
    fits: pick([P.fits], [en(E.fits)], [P.fits, en(E.greatJob)]),
    notFit: pick([P.notFit], [en(E.notFit)]),

    // English lessons: the letters are always English; instructions follow the mode.
    abcIntro: pick([P.abcIntro], [en(E.abcIntro)]),
    letterTap: (l: Letter) => pick([en(E.letterTap(l)), P.meaning(l.vi)], [en(E.letterTap(l))]),
    findPrompt: (l: Letter) => pick([P.findPrompt, en(E.letterName(l))], [en(E.findPrompt(l))]),
    findCorrect: (l: Letter) => pick([P.correct, en(E.letterExample(l))], [en(E.findCorrect(l))]),
    findWrong: (l: Letter) => pick([en(E.letterName(l)), P.tryAgain], [en(E.findWrong(l))]),
    abcDone: pick([P.abcDone], [en(E.abcDone)], [P.abcDone, en(E.abcDone)]),
    findLowerPrompt: (l: Letter) => pick([P.findLower, en(E.letterName(l))], [en(E.findLower(l))]),
    letterSound: (letter: string) => [en(E.letterSound(letter))] as Speech,

    vocabIntro: pick([P.vocabIntro], [en(E.vocabIntro)]),
    topic: (t: Topic) => pick([en(E.word(t.en)), P.meaning(t.vi)], [en(E.word(t.en))]),
    wordTap: (w: Word) => pick([en(E.word(w.en)), P.meaning(w.vi)], [en(E.word(w.en))]),
    vocabFind: (w: Word) => pick([P.vocabFind, en(E.word(w.en))], [en(E.vocabFind(w))]),
    vocabCorrect: (w: Word) => pick([P.correct, en(E.word(w.en)), P.meaning(w.vi)], [en(E.vocabCorrect(w))]),
    vocabWrong: (w: Word) => pick([en(E.word(w.en)), P.tryAgain], [en(E.vocabWrong(w))]),

    blendIntro: pick([P.blendIntro], [en(E.blendIntro)]),
    blend: (b: BlendWord) => [en(E.blend(b.word))] as Speech,
    blendCorrect: (b: BlendWord) => pick([P.correct, en(E.word(b.word)), P.meaning(b.vi)], [en(E.vocabCorrect({ en: b.word }))]),
    blendWrong: (b: BlendWord) => pick([en(E.word(b.word)), P.tryAgain], [en(E.vocabWrong({ en: b.word }))]),

    songIntro: pick([P.songIntro], [en(E.songIntro)]),
    songTitle: (s: Song) => pick([P.meaning(s.vi)], [en(E.gameTitle(s.title))], [P.meaning(s.vi), en(E.gameTitle(s.title))]),
  };
}

export type Talk = ReturnType<typeof talk>;
