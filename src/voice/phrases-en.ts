import { ANIMALS, type Animal } from "@/games/animal-sounds/data";
import { COLORS, OBJECTS } from "@/games/color-matching/data";
import { ITEMS, NUMBER_WORDS_EN } from "@/games/counting/logic";
import { SHAPES } from "@/games/puzzles/shapes";
import { TEMPLATES } from "@/games/drawing/templates";
import { LETTERS, type Letter } from "@/games/alphabet/letters";
import { TOPICS, type Word } from "@/games/english/vocab";
import { BLEND_WORDS } from "@/games/english/blend";
import { SONGS } from "@/games/songs/songs";
import { ENGLISH_NICKNAMES } from "./names";
import { FIND_TOPICS, VOCAB_TOPICS } from "@/games/vocab/words";
import { PLACE_PICTURES, type PlacePicture } from "@/games/shared/placePictures";
import { extraEnLines, extraLines } from "./extra-lines";
import { FEELINGS, SITUATIONS, type Feeling, type Situation } from "@/games/feelings/data";
import { DOT_SHAPES, type DotShape } from "@/games/dots/shapes";
import { PAIRS, type Pair } from "@/games/pairs/data";
import { SEQ_STORIES, type SeqStory, type Step } from "@/games/sequence/data";
import { WEATHERS, type Weather, type WearItem } from "@/games/weather/data";
import { FRIENDS, SPOTS, type Spot, type Thing } from "@/games/position/data";
import { TOOLS, bareEn, type Tool } from "@/games/riddle/data";
import { DEEDS, type Deed } from "@/games/safety/data";
import { MOVES, type Move } from "@/games/bear-says/data";
import { SORT_SETS, type SortGroup, type SortItem, type SortSet } from "@/games/sorting/data";
import { DAY_SCRIPTS } from "@/games/roleplay/day/scripts";
import { GAMES } from "@/game-engine/registry";
import { PLACES } from "@/game-engine/world";
import { normalizePhrase } from "./phrases-core";

/**
 * Every English sentence the app says, read by an English voice (Kokoro TTS,
 * see scripts/voice/generate_en.py). Same rules as the Vietnamese `P`: games
 * only speak lines built here, and `allEnglishPhrases()` lists every output.
 *
 * `{name:A}` / `{sound:A}` are spelled out as exact phonemes by the generator.
 */

type Item = (typeof ITEMS)[number];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const num = (n: number) => NUMBER_WORDS_EN[n] ?? String(n);
const countOf = (item: Item, n: number) => `${num(n)} ${n === 1 ? item.en : item.enPlural}`;

export const name = (l: Pick<Letter, "id">) => `{name:${l.id}}`;
/** "A is for apple!", or "Fox ends with X!" when the word does not start with the letter. */
const example = (l: Letter) =>
  l.word.toUpperCase().startsWith(l.id) ? `${name(l)} is for ${l.word}!` : `${cap(l.word)} ends with ${name(l)}!`;

/** Animals whose plural is not just an added "s". */
const ODD_PLURALS: Record<string, string> = { sheep: "sheep", fox: "foxes", mouse: "mice", wolf: "wolves" };

export const E = {
  greeting: "Hello! What shall we play today?",
  hello: "Hi",
  greetingRest: "What shall we play today?",
  sample: "Hello! I'm Little Bear.",
  gameDone: "Great job! You did it!",
  stageClear: "Great job! You cleared a stage and got a new sticker!",
  stagesAll: "Amazing! You cleared every stage of this game!",
  albumIntro: "This is your sticker album. Clear a stage to get a new sticker!",
  greatJob: "Great job!",
  gameTitle: (title: string) => title,
  /** A single word being learned, said on its own: "Dog!" */
  word: (w: string) => `${cap(w)}!`,

  animalPrompt: (a: Pick<Animal, "en">, nameHint: boolean) =>
    nameHint
      ? `${cap(a.en.sound)}! The ${a.en.name} says ${a.en.sound}. Where is the ${a.en.name}?`
      : `${cap(a.en.sound)}! Who says ${a.en.sound}?`,
  animalCorrect: (a: Pick<Animal, "en">) => `Yes! The ${a.en.name} says ${a.en.sound}!`,
  animalWrong: (a: Pick<Animal, "en">) => `That's the ${a.en.name}. Try again!`,

  memoryIntro: "Flip the cards and find two that match!",
  patternIntro: "Look at the pictures. What comes next?",
  patternRight: "Yes! You found the pattern!",
  patternWrong: "Not quite. Look again!",
  shadowIntro: "Whose shadow is this?",
  shadowRight: (a: Pick<Animal, "en">) => `Yes! It's the ${a.en.name}'s shadow!`,
  shadowWrong: "Not quite. Look at the shadow again!",
  sortIntro: (s: Pick<SortSet, "intro">) => s.intro.en,
  sortRight: (i: Pick<SortItem, "en">, g: Pick<SortGroup, "says">) => `Yes! ${cap(i.en)}! ${g.says.en}!`,
  sortWrong: "Not quite. Try the other one!",
  oddIntro: "Which one doesn't belong with the others?",
  oddWrong: "Not quite. Look again!",
  compareBig: "Tap the biggest one!",
  compareSmall: "Tap the smallest one!",
  compareOrder: "Tap them from the smallest to the biggest!",
  compareMore: "Which side has more?",
  compareFewer: "Which side has fewer?",
  feelFind: (f: Pick<Feeling, "en">) => `Find the ${f.en} face!`,
  feelRight: (f: Pick<Feeling, "en" | "tip">) => `Yes! That's ${f.en}. ${f.tip.en}`,
  feelWrong: (f: Pick<Feeling, "en">) => `This one is ${f.en}. Try again!`,
  feelStory: (s: Pick<Situation, "en">) => s.en,
  xyloIntro: "Let's play the xylophone! Pick a song, then tap the glowing bar.",
  dotsIntro: "Connect the dots in order! Start at the green dot.",
  dotsReveal: (s: Pick<DotShape, "en">) => `Look! It's a ${s.en}!`,
  pairsAsk: (p: Pair) => `What goes with the ${p.a.en}?`,
  pairsRight: (p: Pair) => `Yes! The ${p.a.en} goes with the ${p.b.en}!`,
  seqIntro: "Put the pictures in order! What comes first?",
  seqWrong: "Not yet. What comes first?",
  seqStep: (s: Pick<Step, "en">) => `${s.en}.`,
  seqStory: (st: Pick<SeqStory, "steps">) => `Great job! ${st.steps.map((s) => `${s.en}.`).join(" ")}`,
  weatherAsk: (w: Pick<Weather, "en" | "inside">) => `${w.en} ${w.inside ? "What do you need?" : "What should you bring?"}`,
  weatherAskAll: (w: Pick<Weather, "en" | "inside">) => `${w.en} ${w.inside ? "Find two things you need!" : "Find two things to bring!"}`,
  weatherRight: (i: Pick<WearItem, "say">) => `Yes! ${i.say.en}`,
  weatherWrong: "Not for this weather. Try again!",
  posAsk: (t: Pick<Thing, "en">, s: Pick<Spot, "en">, h: Pick<Thing, "en">) => `Find the ${t.en} ${s.en} the ${h.en}!`,
  posRight: (t: Pick<Thing, "en">, s: Pick<Spot, "en">, h: Pick<Thing, "en">) => `Yes! The ${t.en} is ${s.en} the ${h.en}.`,
  posWrong: "Not that one. Look again!",
  riddleAsk: (t: Pick<Tool, "useEn">) => `What do we use to ${t.useEn}?`,
  riddleRight: (t: Pick<Tool, "en" | "useEn">) => `Yes! We use ${t.en} to ${t.useEn}.`,
  riddleWrong: "That's not for this. Try again!",
  safetyIntro: "If it's a good thing to do, tap green. If not, tap red!",
  safetyAsk: (d: Pick<Deed, "en">) => `Should you ${d.en}?`,
  safetyRight: (d: Pick<Deed, "whyEn">) => `That's right! ${d.whyEn}`,
  safetyWrong: "Think again!",
  bearIntro: "Do what Bear says! Tap the green button when you're done.",
  bearIntroTrick: "Do what Bear says! But if Bunny says it, stay still and tap red.",
  bearSays: (m: Pick<Move, "en">) => `Bear says: ${m.en}!`,
  bunnySays: (m: Pick<Move, "en">) => `Bunny says: ${m.en}!`,
  bearGood: "Great moving!",
  bearTrickRight: "Right! Bunny said it, so we stay still.",
  bearTrickWrong: "Oops, that was Bunny! Next time, stay still.",
  bearNotTrick: "Bear said it, so let's do it!",
  traceIntro: "Trace the dots with your finger! Start at the green dot.",
  traceNumber: (n: number) => `Number ${num(n)}.`,
  traceNumberDone: (n: number) => `Great job! Number ${num(n)}!`,
  memoryMatchThing: (p: Pick<PlacePicture, "enPlural">) => `A match! Two ${p.enPlural}!`,
  memoryMatch: (a: Pick<Animal, "en">) => `A match! Two ${ODD_PLURALS[a.en.name] ?? `${a.en.name}s`}!`,

  colorPrompt: (color: string, object: string | null) =>
    `${object ? `The ${object} is ${color}.` : `A ${color} balloon.`} Put it in the ${color} basket!`,
  colorCorrect: (color: string) => `Yes! ${cap(color)}!`,
  colorWrong: (color: string) => `That's ${color}. Try again!`,

  countPrompt: (item: Item) => `How many ${item.enPlural}? Tap each one to count!`,
  addPrompt: (item: Item, a: number, b: number) =>
    `${cap(countOf(item, a))}, and ${num(b)} more. How many ${item.enPlural} altogether?`,
  number: (n: number) => num(n),
  countCorrect: (item: Item, n: number) => `Yes! ${cap(countOf(item, n))}!`,
  countWrong: "Not quite. Let's count again!",

  puzzleIntro: "Drag the shapes to the right places!",
  shapeName: (shape: string) => `${cap(shape)}!`,
  puzzleDone: "All done! Well done!",
  puzzleWrong: (shape: string) => `This spot is for the ${shape}. Try another one!`,

  drawIntro: "Pick a color and draw something beautiful!",
  drawClearConfirm: "Tap again to clear everything",
  templateName: (n: string) => n,

  partIntro: "Which piece is missing? Tap the piece that fits!",
  halvesPrompt: (object: string) => `Find the other half of the ${object}!`,
  halvesCorrect: (object: string) => `Yes! The ${object}!`,
  pieceIntro: "Which puzzle piece is missing? Find the one that fits!",
  fits: "It fits! Well done!",
  notFit: "Not quite. Try again!",

  abcIntro: "Tap a letter to hear it!",
  /** "A. apple!": the letter name, then the picture word. */
  letterTap: (l: Letter) => `${name(l)}. ${l.word}!`,
  letterName: (l: Pick<Letter, "id">) => `${name(l)}.`,
  letterExample: (l: Letter) => example(l),
  findPrompt: (l: Pick<Letter, "id">) => `Find the letter ${name(l)}!`,
  findCorrect: (l: Letter) => `Yes! ${example(l)}`,
  findWrong: (l: Pick<Letter, "id">) => `That's ${name(l)}. Try again!`,
  abcDone: "You know your ABC!",
  findLower: (l: Pick<Letter, "id">) => `Find the small letter ${name(l)}!`,
  letterSound: (letter: string) => `{sound:${letter}}.`,

  vocabIntro: "Tap a picture to hear the word!",
  /** "Find the dog!", or "Find red!" for colours and numbers. */
  wordFind: (w: Pick<Word, "en" | "hex" | "digit">) => `Find ${w.hex || w.digit ? "" : "the "}${w.en}!`,
  vocabCorrect: (w: Pick<Word, "en">) => `Yes! ${cap(w.en)}!`,
  vocabWrong: (w: Pick<Word, "en">) => `${cap(w.en)}! Try again!`,

  blendIntro: "Listen to the sounds and find the picture!",
  /** "c, a, t. Cat!" with each letter's sound. */
  blend: (word: string) => `${[...word.toUpperCase()].map((c) => `{sound:${c}}`).join(", ")}. ${cap(word)}!`,

  songIntro: "Let's sing together!",
  helloName: (n: string) => `Hi ${n}! What shall we play today?`,
  bodyIntro: "Tap the body to hear its name! Swipe to turn around.",
  bodyDone: "Well done! You know your body!",
  dressIntro: "Pick a friend, then pick clothes to put on! Swipe to turn around.",
  dressDone: "Well done! You know all the clothes!",
  homeIntro: "Tap a thing to hear its name! Pick a room below.",
  homeDone: "Well done! You know everything in the house!",
  marketIntro: "Let's go shopping with mum and dad! Tap a thing to hear its name.",
  marketDone: "Well done! You know everything at the supermarket!",
  schoolIntro: "Let's go to kindergarten! Tap a thing to hear its name.",
  schoolDone: "Well done! You know everything at school!",
  parkIntro: "Let's go to the park! Tap a thing to hear its name.",
  parkDone: "Well done! You know everything in the park!",
  doctorIntro: "Let's visit the doctor! Tap a thing to hear its name.",
  doctorDone: "Well done! You know everything at the doctor's!",
  vocabFindIntro: "Let's play find it! Listen, then tap the right one.",
  vocabFind: (w: string) => `Find the ${w}!`,
  vocabFindDone: "You found them all! Great job!",
  yes: "Yes!",

  restTime: "That's enough play for today! Let's rest our eyes. See you tomorrow!",
  placeSoon: "Coming soon! See you there!",
  placeLocked: "Ask Mum or Dad to open this place!",
  dayIntro: "Let's spend a day at home with Mum! Listen, then tap the right thing.",
  /** A line of a role-play day: the grown-up's words or the child's reply (from the script). */
  dayLine: (en: string) => en,
  parkDayIntro: "Let's spend a day at the park with Mum! Listen, then tap the right thing.",
  doctorDayIntro: "Let's visit the doctor! The doctor is very kind. Listen, then tap the right thing.",
  schoolDayIntro: "Let's spend a day at kindergarten! Listen to your teacher, then tap the right thing.",

  shopPick: "Who are you today? Pick your friend!",
  shopIntro: "Let's go shopping! We need:",
  shopWalk: "Tap the floor to walk. Tap a thing to put it in the cart!",
  shopNotNeeded: "Oops! We don't need this.",
  shopGotAll: "We have everything! Let's go to the checkout!",
  shopReplyHint: "Tap what you want to say.",
  shopPayHint: "Tap the coins to pay.",
  shopDone: "Well done! You went shopping all by yourself!",
  cashier: {
    hello: "Hello! How are you?",
    scan: "Let me scan your things.",
    bag: "Do you need a bag?",
    bagYes: "Here you are!",
    bagNo: "Okay!",
    thanks: "Thank you! Goodbye!",
  },
  payCoins: (n: number) => `That's ${num(n)} coins, please.`,
  reply: {
    fine: "I'm fine, thank you!",
    happy: "I'm happy!",
    yes: "Yes, please!",
    no: "No, thank you!",
    bye: "Goodbye!",
    seeYou: "See you later!",
  },
} as const;

const MAX_ADDEND = 5;
const MAX_COUNT = 10;

export function allEnglishPhrases(): string[] {
  const out: string[] = [
    E.greeting, E.hello, E.greetingRest, E.sample, E.gameDone, E.stageClear, E.stagesAll, E.albumIntro, E.greatJob, E.countWrong, E.puzzleIntro,
    E.puzzleDone, E.drawIntro, E.drawClearConfirm, E.abcIntro, E.memoryIntro, E.patternIntro, E.patternRight, E.patternWrong, E.shadowIntro, E.shadowWrong, E.sortWrong, E.traceIntro, E.posWrong, ...FRIENDS.flatMap((f) => [E.word(f.thing.en), ...SPOTS.flatMap((sp) => [E.posAsk(f.thing, sp, f.holder), E.posRight(f.thing, sp, f.holder)])]), E.riddleWrong, ...TOOLS.flatMap((t) => [E.riddleAsk(t), E.riddleRight(t), E.word(bareEn(t))]), E.safetyIntro, E.safetyWrong, ...DEEDS.flatMap((d) => [E.safetyAsk(d), E.safetyRight(d)]), E.bearIntro, E.bearIntroTrick, E.bearGood, E.bearTrickRight, E.bearTrickWrong, E.bearNotTrick, ...MOVES.flatMap((m) => [E.bearSays(m), E.bunnySays(m)]), E.weatherWrong, ...WEATHERS.flatMap((w) => [E.weatherAsk(w), E.weatherAskAll(w), ...w.items.flatMap((i) => [E.weatherRight(i), E.word(i.en)])]), E.seqIntro, E.seqWrong, ...SEQ_STORIES.flatMap((st) => [E.seqStory(st), ...st.steps.map((s) => E.seqStep(s))]), ...PAIRS.flatMap((p) => [E.pairsAsk(p), E.pairsRight(p), E.word(p.b.en)]), E.dotsIntro, ...DOT_SHAPES.flatMap((s) => [E.dotsReveal(s), E.word(s.en)]), E.xyloIntro, ...FEELINGS.flatMap((f) => [E.feelFind(f), E.feelRight(f), E.feelWrong(f), E.word(f.en)]), ...SITUATIONS.map((s) => E.feelStory(s)), E.compareBig, E.compareSmall, E.compareOrder, E.compareMore, E.compareFewer, E.oddIntro, E.oddWrong, ...NUMBER_WORDS_EN.slice(0, 10).flatMap((_, n) => [E.traceNumber(n), E.traceNumberDone(n), E.number(n)]), ...SORT_SETS.flatMap((s) => [E.sortIntro(s), ...s.groups.flatMap((g) => g.items.flatMap((i) => [E.word(i.en), E.sortRight(i, g)]))]), E.abcDone, E.word("hello"),
    E.partIntro, E.pieceIntro, E.fits, E.notFit, E.bodyIntro, E.bodyDone, E.dressIntro, E.dressDone, E.homeIntro, E.homeDone, E.marketIntro, E.marketDone, E.schoolIntro, E.schoolDone, E.parkIntro, E.parkDone, E.doctorIntro, E.doctorDone, E.vocabFindIntro, E.vocabFindDone, E.yes, E.dayIntro, E.schoolDayIntro, E.parkDayIntro, E.doctorDayIntro,
    ...DAY_SCRIPTS.flatMap((s) => [s.hello, s.bye, ...s.steps.map((d) => d.en), ...s.replies.hello.map((r) => r.text), ...s.replies.bye.map((r) => r.text)].map(E.dayLine)), E.shopPick, E.shopIntro, E.shopWalk, E.shopNotNeeded, E.shopGotAll, E.shopReplyHint, E.shopPayHint, E.shopDone,
    ...Object.values(E.cashier), ...Object.values(E.reply), E.payCoins(2), E.payCoins(3),
  ];
  for (const g of GAMES) out.push(E.gameTitle(g.en.title));
  for (const pl of PLACES) out.push(E.gameTitle(pl.en));
  out.push(E.placeSoon, E.placeLocked, E.restTime);
  for (const a of ANIMALS) {
    out.push(E.animalPrompt(a, true), E.animalPrompt(a, false), E.animalCorrect(a), E.animalWrong(a), E.word(a.en.name), E.memoryMatch(a), E.shadowRight(a));
  }
  for (const c of COLORS) out.push(E.colorPrompt(c.en, null), E.colorCorrect(c.en), E.colorWrong(c.en), E.word(c.en));
  for (const o of OBJECTS) {
    const c = COLORS.find((x) => x.id === o.color);
    if (c) out.push(E.colorPrompt(c.en, o.en));
    out.push(E.halvesPrompt(o.en), E.halvesCorrect(o.en), E.word(o.en));
  }
  for (let n = 1; n <= MAX_COUNT; n++) out.push(E.number(n));
  for (const item of ITEMS) {
    out.push(E.countPrompt(item));
    for (let n = 1; n <= MAX_COUNT; n++) out.push(E.countCorrect(item, n));
    for (let a = 1; a <= MAX_ADDEND; a++)
      for (let b = 1; b <= MAX_ADDEND && a + b <= MAX_COUNT; b++) out.push(E.addPrompt(item, a, b));
  }
  for (const l of extraLines()) out.push(l.en);
  out.push(...extraEnLines());
  for (const pic of PLACE_PICTURES) {
    out.push(E.countPrompt(pic), E.memoryMatchThing(pic), E.word(pic.say ?? pic.en));
    for (let n = 1; n <= MAX_COUNT; n++) out.push(E.countCorrect(pic, n));
  }
  for (const s of SHAPES) out.push(E.shapeName(s.en), E.puzzleWrong(s.en));
  for (const t of TEMPLATES) out.push(E.templateName(t.en));
  for (const l of LETTERS) {
    out.push(E.letterTap(l), E.letterName(l), E.letterExample(l), E.findPrompt(l), E.findCorrect(l), E.findWrong(l));
  }
  out.push(...allEnglishLessonPhrases());
  for (const topic of VOCAB_TOPICS) for (const w of topic.words) out.push(E.word(w.en));
  for (const topic of FIND_TOPICS) for (const w of topic.words) out.push(E.vocabFind(w.en));
  return [...new Set(out.map(normalizePhrase))];
}

/**
 * English lines of the English lessons, which are used in every language mode.
 * In Vietnamese mode only these are downloaded for offline play.
 */
export function allEnglishLessonPhrases(): string[] {
  const out: string[] = [E.vocabIntro, E.blendIntro, E.songIntro, E.abcIntro, E.abcDone];
  for (const g of GAMES) if (g.kind === "lesson") out.push(E.gameTitle(g.en.title));
  for (const l of LETTERS) {
    out.push(E.letterTap(l), E.letterName(l), E.letterExample(l), E.findPrompt(l), E.findCorrect(l), E.findWrong(l));
    out.push(E.findLower(l), E.letterSound(l.id));
  }
  for (const t of TOPICS) {
    out.push(E.word(t.en));
    for (const w of t.words) out.push(E.word(w.en), E.wordFind(w), E.vocabCorrect(w), E.vocabWrong(w));
  }
  for (const b of BLEND_WORDS) {
    out.push(E.blend(b.word), E.word(b.word), E.vocabCorrect({ en: b.word }), E.vocabWrong({ en: b.word }));
  }
  for (const s of SONGS) out.push(E.gameTitle(s.title));
  return [...new Set(out.map(normalizePhrase))];
}

/** "Hi Chip! What shall we play today?" for nicknames an English voice can read. */
export function allEnglishNamePhrases(): string[] {
  return [...new Set(ENGLISH_NICKNAMES.map((n) => normalizePhrase(E.helloName(n))))];
}
