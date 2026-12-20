import type { SpeechPart, Say } from "@/game-engine/audio";
import type { LangMode } from "@/i18n/lang";
import type { Animal } from "@/games/animal-sounds/data";
import type { Feeling, Situation } from "@/games/feelings/data";
import type { DotShape } from "@/games/dots/shapes";
import type { Pair } from "@/games/pairs/data";
import type { SeqStory, Step } from "@/games/sequence/data";
import type { Weather, WearItem } from "@/games/weather/data";
import type { Spot, Thing } from "@/games/position/data";
import { bareEn, type Tool } from "@/games/riddle/data";
import type { Deed } from "@/games/safety/data";
import type { Move } from "@/games/bear-says/data";
import type { SortGroup, SortItem, SortSet } from "@/games/sorting/data";
import type { KidColor } from "@/games/color-matching/data";
import type { ITEMS } from "@/games/counting/logic";
import type { Shape } from "@/games/puzzles/shapes";
import type { DrawTemplate } from "@/games/drawing/templates";
import type { Letter } from "@/games/alphabet/letters";
import type { Topic, Word } from "@/games/english/vocab";
import type { BlendWord } from "@/games/english/blend";
import type { Song } from "@/games/songs/songs";
import type { VocabWord } from "@/games/vocab/words";
import type { PlacePicture } from "@/games/shared/placePictures";
import type { CashierLine, ReplyId } from "@/games/roleplay/shop/script";
import type { DayStep } from "@/games/roleplay/day/script";
import type { VoiceGender } from "./catalog";
import type { GameDefinition } from "@/game-engine/types";
import type { Place } from "@/game-engine/world";
import { P } from "./phrases";
import type { Line } from "./lines";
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
    /** A two-language line kept with its content (see voice/lines.ts). */
    line: (l: Line): Speech => pick([l.vi], [en(l.en)]),
    greeting: pick([P.greeting], [en(E.greeting)], [P.greeting, en(E.word("hello"))]),
    sample: pick([P.sample], [en(E.sample)]),
    gameDone: pick([P.gameDone], [en(E.gameDone)], [P.gameDone, en(E.greatJob)]),
    stageClear: pick([P.stageClear], [en(E.stageClear)], [P.stageClear, en(E.greatJob)]),
    stagesAll: pick([P.stagesAll], [en(E.stagesAll)], [P.stagesAll, en(E.greatJob)]),
    albumIntro: pick([P.albumIntro], [en(E.albumIntro)]),
    placeTitle: (pl: Place) => pick([P.gameTitle(pl.title)], [en(E.gameTitle(pl.en))], [P.gameTitle(pl.title), en(E.gameTitle(pl.en))]),
    placeSoon: pick([P.placeSoon], [en(E.placeSoon)]),
    placeLocked: pick([P.placeLocked], [en(E.placeLocked)]),
    restTime: pick([P.restTime], [en(E.restTime)], [P.restTime, en(E.restTime)]),
    gameTitle: (g: GameDefinition) => pick([P.gameTitle(g.title)], [en(E.gameTitle(g.en.title))], [P.gameTitle(g.title), en(E.gameTitle(g.en.title))]),

    animalPrompt: (a: Animal, nameHint: boolean) => pick([P.animalPrompt(a, nameHint)], [en(E.animalPrompt(a, nameHint))]),
    animalCorrect: (a: Animal) => withWord(P.animalCorrect(a), E.animalCorrect(a), a.en.name),
    animalWrong: (a: Animal) => withWord(P.animalWrong(a), E.animalWrong(a), a.en.name),
    memoryIntro: pick([P.memoryIntro], [en(E.memoryIntro)]),
    patternIntro: pick([P.patternIntro], [en(E.patternIntro)]),
    patternRight: pick([P.patternRight], [en(E.patternRight)], [P.patternRight, en(E.greatJob)]),
    patternWrong: pick([P.patternWrong], [en(E.patternWrong)]),
    shadowIntro: pick([P.shadowIntro], [en(E.shadowIntro)]),
    shadowRight: (a: Animal) => withWord(P.shadowRight(a), E.shadowRight(a), a.en.name),
    shadowWrong: pick([P.shadowWrong], [en(E.shadowWrong)]),
    sortIntro: (s: SortSet) => pick([P.sortIntro(s)], [en(E.sortIntro(s))]),
    sortItem: (i: SortItem) => pick([P.sortItem(i)], [en(E.word(i.en))], [P.sortItem(i), en(E.word(i.en))]),
    sortRight: (i: SortItem, g: SortGroup) => pick([P.sortRight(i, g)], [en(E.sortRight(i, g))]),
    sortWrong: pick([P.sortWrong], [en(E.sortWrong)]),
    oddIntro: pick([P.oddIntro], [en(E.oddIntro)]),
    oddWrong: pick([P.oddWrong], [en(E.oddWrong)]),
    compareBig: pick([P.compareBig], [en(E.compareBig)]),
    compareSmall: pick([P.compareSmall], [en(E.compareSmall)]),
    compareOrder: pick([P.compareOrder], [en(E.compareOrder)]),
    compareMore: pick([P.compareMore], [en(E.compareMore)]),
    compareFewer: pick([P.compareFewer], [en(E.compareFewer)]),
    compareRight: pick([P.correct], [en(E.greatJob)], [P.correct, en(E.greatJob)]),
    feelFind: (f: Feeling) => withWord(P.feelFind(f), E.feelFind(f), f.en),
    feelRight: (f: Feeling) => withWord(P.feelRight(f), E.feelRight(f), f.en),
    feelWrong: (f: Feeling) => pick([P.feelWrong(f)], [en(E.feelWrong(f))]),
    feelStory: (s: Situation) => pick([P.feelStory(s)], [en(E.feelStory(s))]),
    xyloIntro: pick([P.xyloIntro], [en(E.xyloIntro)]),
    dotsIntro: pick([P.dotsIntro], [en(E.dotsIntro)]),
    dotsReveal: (s: DotShape) => withWord(P.dotsReveal(s), E.dotsReveal(s), s.en),
    pairsAsk: (p: Pair) => pick([P.pairsAsk(p)], [en(E.pairsAsk(p))]),
    pairsRight: (p: Pair) => withWord(P.pairsRight(p), E.pairsRight(p), p.b.en),
    seqIntro: pick([P.seqIntro], [en(E.seqIntro)]),
    seqWrong: pick([P.seqWrong], [en(E.seqWrong)]),
    seqStep: (s: Step) => pick([P.seqStep(s)], [en(E.seqStep(s))]),
    seqStory: (st: SeqStory) => pick([P.seqStory(st)], [en(E.seqStory(st))]),
    weatherAsk: (w: Weather) => pick([P.weatherAsk(w)], [en(E.weatherAsk(w))]),
    weatherAskAll: (w: Weather) => pick([P.weatherAskAll(w)], [en(E.weatherAskAll(w))]),
    weatherRight: (i: WearItem) => withWord(P.weatherRight(i), E.weatherRight(i), i.en),
    weatherWrong: pick([P.weatherWrong], [en(E.weatherWrong)]),
    posAsk: (t: Thing, s: Spot, h: Thing) => pick([P.posAsk(t, s, h)], [en(E.posAsk(t, s, h))]),
    posRight: (t: Thing, s: Spot, h: Thing) => withWord(P.posRight(t, s, h), E.posRight(t, s, h), t.en),
    posWrong: pick([P.posWrong], [en(E.posWrong)]),
    riddleAsk: (t: Tool) => pick([P.riddleAsk(t)], [en(E.riddleAsk(t))]),
    riddleRight: (t: Tool) => withWord(P.riddleRight(t), E.riddleRight(t), bareEn(t)),
    riddleWrong: pick([P.riddleWrong], [en(E.riddleWrong)]),
    safetyIntro: pick([P.safetyIntro], [en(E.safetyIntro)]),
    safetyAsk: (d: Deed) => pick([P.safetyAsk(d)], [en(E.safetyAsk(d))]),
    safetyRight: (d: Deed) => pick([P.safetyRight(d)], [en(E.safetyRight(d))]),
    safetyWrong: pick([P.safetyWrong], [en(E.safetyWrong)]),
    bearIntro: (tricks: boolean) => (tricks ? pick([P.bearIntroTrick], [en(E.bearIntroTrick)]) : pick([P.bearIntro], [en(E.bearIntro)])),
    /** Moves are said in English in bilingual mode too: short, fun lines to learn by doing. */
    bearSays: (m: Move) => pick([P.bearSays(m)], [en(E.bearSays(m))]),
    bunnySays: (m: Move) => pick([P.bunnySays(m)], [en(E.bunnySays(m))]),
    bearGood: pick([P.bearGood], [en(E.bearGood)], [P.bearGood, en(E.greatJob)]),
    bearTrickRight: pick([P.bearTrickRight], [en(E.bearTrickRight)]),
    bearTrickWrong: pick([P.bearTrickWrong], [en(E.bearTrickWrong)]),
    bearNotTrick: pick([P.bearNotTrick], [en(E.bearNotTrick)]),
    traceIntro: pick([P.traceIntro], [en(E.traceIntro)]),
    traceNumber: (n: number) => pick([P.traceNumber(n)], [en(E.traceNumber(n))], [P.traceNumber(n), en(E.number(n))]),
    traceNumberDone: (n: number) => pick([P.traceNumberDone(n)], [en(E.traceNumberDone(n))], [P.traceNumberDone(n), en(E.number(n))]),
    /** Letters are always said in English, as in the alphabet games. */
    traceLetter: (l: Letter) => [en(E.letterName(l))],
    memoryMatchThing: (p: PlacePicture) => withWord(P.memoryMatch(p), E.memoryMatchThing(p), p.say ?? p.en),
    memoryMatch: (a: Animal) => withWord(P.memoryMatch(a), E.memoryMatch(a), a.en.name),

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
    wordFind: (w: Word) => pick([P.wordFind, en(E.word(w.en))], [en(E.wordFind(w))]),
    vocabCorrect: (w: Word) => pick([P.correct, en(E.word(w.en)), P.meaning(w.vi)], [en(E.vocabCorrect(w))]),
    vocabWrong: (w: Word) => pick([en(E.word(w.en)), P.tryAgain], [en(E.vocabWrong(w))]),

    blendIntro: pick([P.blendIntro], [en(E.blendIntro)]),
    blend: (b: BlendWord) => [en(E.blend(b.word))] as Speech,
    blendCorrect: (b: BlendWord) => pick([P.correct, en(E.word(b.word)), P.meaning(b.vi)], [en(E.vocabCorrect({ en: b.word }))]),
    blendWrong: (b: BlendWord) => pick([en(E.word(b.word)), P.tryAgain], [en(E.vocabWrong({ en: b.word }))]),

    songIntro: pick([P.songIntro], [en(E.songIntro)]),
    songTitle: (s: Song) => pick([P.meaning(s.vi)], [en(E.gameTitle(s.title))], [P.meaning(s.vi), en(E.gameTitle(s.title))]),

    // Picture-word lessons: Vietnamese first in "Tiếng Việt" mode (the English word after it),
    // English first in bilingual mode, English only in English mode.
    vocabTap: (w: VocabWord) => pick([P.meaning(w.vi), en(E.word(w.en))], [en(E.word(w.en))], [en(E.word(w.en)), P.meaning(w.vi)]),
    bodyIntro: pick([P.bodyIntro], [en(E.bodyIntro)]),
    bodyDone: pick([P.bodyDone], [en(E.bodyDone)], [P.bodyDone, en(E.bodyDone)]),
    dressIntro: pick([P.dressIntro], [en(E.dressIntro)]),
    dressDone: pick([P.dressDone], [en(E.dressDone)], [P.dressDone, en(E.dressDone)]),
    homeIntro: pick([P.homeIntro], [en(E.homeIntro)]),
    homeDone: pick([P.homeDone], [en(E.homeDone)], [P.homeDone, en(E.homeDone)]),
    marketIntro: pick([P.marketIntro], [en(E.marketIntro)]),
    marketDone: pick([P.marketDone], [en(E.marketDone)], [P.marketDone, en(E.marketDone)]),
    schoolIntro: pick([P.schoolIntro], [en(E.schoolIntro)]),
    schoolDone: pick([P.schoolDone], [en(E.schoolDone)], [P.schoolDone, en(E.schoolDone)]),
    parkIntro: pick([P.parkIntro], [en(E.parkIntro)]),
    parkDone: pick([P.parkDone], [en(E.parkDone)], [P.parkDone, en(E.parkDone)]),
    doctorIntro: pick([P.doctorIntro], [en(E.doctorIntro)]),
    doctorDone: pick([P.doctorDone], [en(E.doctorDone)], [P.doctorDone, en(E.doctorDone)]),
    // "Find it" game in the picture-word lessons: in "Tiếng Việt" mode the Vietnamese name comes first, then the
    // English one the intro promises; English only in the other modes.
    vocabFindIntro: pick([P.vocabFindIntro], [en(E.vocabFindIntro)]),
    vocabFind: (w: VocabWord) => pick([P.vocabFindLook, P.meaning(w.vi), en(E.word(w.en))], [en(E.vocabFind(w.en))], [P.vocabFindLook, en(E.word(w.en))]),
    vocabFound: (w: VocabWord) =>
      pick([P.correct, P.meaning(w.vi), en(E.word(w.en))], [en(E.yes), en(E.word(w.en))], [P.correct, en(E.word(w.en)), P.meaning(w.vi)]),
    vocabNotThis: (tapped: VocabWord) =>
      pick([P.meaning(tapped.vi), P.tryAgain], [en(E.word(tapped.en)), en(E.notFit)], [en(E.word(tapped.en)), P.tryAgain]),
    vocabFindDone: pick([P.vocabFindDone], [en(E.vocabFindDone)], [P.vocabFindDone, en(E.vocabFindDone)]),

    // Role-play days. The grown-up always speaks English in a female voice.
    dayIntro: pick([P.dayIntro], [en(E.dayIntro)]),
    schoolDayIntro: pick([P.schoolDayIntro], [en(E.schoolDayIntro)]),
    parkDayIntro: pick([P.parkDayIntro], [en(E.parkDayIntro)]),
    doctorDayIntro: pick([P.doctorDayIntro], [en(E.doctorDayIntro)]),
    dayStep: (d: DayStep, w: VocabWord): Speech => {
      const guide: Say = { lang: "en", text: E.dayLine(d.en), voice: "female" };
      return pick([P.dayLine(d.vi), en(E.word(w.en))], [guide], [P.dayLine(d.vi), guide]);
    },
    /** The grown-up's own words (mum, the teacher): always English, female voice. */
    guide: (line: string): Speech => [{ lang: "en", text: E.dayLine(line), voice: "female" }],
    /** The child's reply, in the child's chosen voice. */
    kidSays: (line: string, voice: VoiceGender): Speech => [{ lang: "en", text: E.dayLine(line), voice }],

    // Role-play: shopping with mum. Mum's instructions follow the mode; the talk at the till is English.
    shopPick: pick([P.shopPick], [en(E.shopPick)]),
    shopIntro: (items: VocabWord[]) => [...pick([P.shopIntro], [en(E.shopIntro)]), ...items.map((w) => en(E.word(w.en)))],
    shopWalk: pick([P.shopWalk], [en(E.shopWalk)]),
    shopNotNeeded: (w: VocabWord) => pick([en(E.word(w.en)), P.shopNotNeeded], [en(E.word(w.en)), en(E.shopNotNeeded)]),
    shopGotAll: pick([P.shopGotAll], [en(E.shopGotAll)], [P.shopGotAll, en(E.shopGotAll)]),
    shopReplyHint: pick([P.shopReplyHint], [en(E.shopReplyHint)]),
    shopPayHint: pick([P.shopPayHint], [en(E.shopPayHint)]),
    shopDone: pick([P.shopDone], [en(E.shopDone)], [P.shopDone, en(E.shopDone)]),
    /** A line said by the cashier, in the cashier's voice. */
    cashier: (line: CashierLine, price: number, voice: VoiceGender): Speech => [
      { lang: "en", text: line === "pay" ? E.payCoins(price) : E.cashier[line], voice },
    ],
    /** What the child chose to say, in the child's voice. */
    reply: (id: ReplyId, voice: VoiceGender): Speech => [{ lang: "en", text: E.reply[id], voice }],
    /** An item word said by the cashier while scanning. */
    scanned: (w: VocabWord, voice: VoiceGender): Speech => [{ lang: "en", text: E.word(w.en), voice }],
  };
}

export type Talk = ReturnType<typeof talk>;
