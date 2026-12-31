import { pick, randInt, shuffle, type Rng } from "@/game-engine/random";
import { SUM_TEXT } from "@/games/grade1/more";
import type { MasteryState } from "@/services/parent/mastery";
import { UNITS, WEEKS, knownAt, lessonPlace, newPicWords, picWordsAt, type MathPart, type PicWord } from "./plan";
import { DEMO_UNITS, T, TONE_WORD, demoWord, keyword } from "./text";
import { TONE_MARK, graphemeKey, parseSyllable, soundKey, type ToneId } from "./syllable";

/** The steps of a lesson that are made for the path (the others are games of the app). */
export type StepId = "path-review" | "path-sound" | "path-build" | "path-write" | "path-math" | "path-story" | "path-check" | "path-test";
export const STEP_IDS: StepId[] = ["path-review", "path-sound", "path-build", "path-write", "path-math", "path-story", "path-check", "path-test"];

export type Show =
  | { type: "text"; text: string }
  | { type: "pic"; emoji: string }
  | { type: "fill"; before: string; after: string; full: string; emoji?: string }
  | { type: "dots"; n: number }
  | { type: "split"; n: number; a: number }
  | { type: "sum"; a: number; b: number; op: "+" | "-"; apples: boolean }
  | { type: "sign"; a: number; b: number }
  | { type: "row"; n: number; dir: 1 | -1 };

/** What a question is about, for the parent's report. */
export type Area = "letters" | "reading" | "math";

export interface TeachCard {
  k: "teach";
  big: string;
  emoji: string;
  /** The word under the picture, and the part of it to colour. */
  word: string;
  say: string[];
  /** Shows the pieces and what they make ("ba" + "◌̀" → "bà") instead of the sound and its picture. */
  parts?: string[];
}
export interface PickCard {
  k: "pick";
  say: string[];
  show?: Show;
  options: string[];
  /** Options are pictures (emoji) instead of text. */
  pics?: boolean;
  answer: string;
  right: string[];
  wrong: string;
  /** Names the right answer after a miss that is not tried again (the check and the test). */
  here?: string;
  detail: Record<string, string>;
  area: Area;
}
export interface BuildCard {
  k: "build";
  word: string;
  /** Pieces in order: onset, rime, tone mark. */
  pieces: string[];
  tiles: string[];
  emoji?: string;
  /** Said when only the tone mark is left, while tone marks are new. */
  addTone?: string;
}
export interface SayCard {
  k: "say";
  text: string;
  scene?: string;
  intro: boolean;
}
export type Card = (TeachCard | PickCard | BuildCard | SayCard) & { lesson: number };
type Draft = TeachCard | PickCard | BuildCard | SayCard;

/** Takes `n` of `pool` that differ in key from the answer and from each other. */
function distract<X>(answerKey: string, pool: X[], key: (x: X) => string, n: number, rng: Rng): X[] {
  const seen = new Set([answerKey]);
  const out: X[] = [];
  for (const x of shuffle(pool, rng)) {
    if (out.length >= n) break;
    const k = key(x);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
  }
  return out;
}

const LOOKALIKE = [["a", "ă", "â"], ["o", "ô", "ơ"], ["u", "ư"], ["e", "ê"], ["d", "đ"], ["b", "d", "đ"], ["p", "q"], ["m", "n"], ["n", "h"], ["ng", "nh"], ["an", "ăn", "ân"], ["on", "ôn"], ["ai", "ay", "ây"], ["au", "âu"], ["ua", "ưa"], ["oc", "ôc"], ["ong", "ông"]];

/** Before three letters are known there is nothing to choose from: letters to come stand in. */
const FIRST = ["a", "b", "c", "o", "m"];

export function findSound(g: string, unit: number, options: number, rng: Rng): PickCard {
  const known = [...knownAt(unit).graphemes];
  const pool = [...new Set([...known, ...(known.length < 5 ? FIRST : [])])].filter((x) => x !== g);
  // â is read like ơ, ă like á: heard alone they cannot be told apart, so they never meet.
  const twins = LOOKALIKE.filter((s) => s.includes(g)).flat().filter((x) => pool.includes(x));
  const two = distract(graphemeKey(g), twins, graphemeKey, 2, rng);
  const same = pool.filter((x) => !two.includes(x) && !two.some((t) => graphemeKey(t) === graphemeKey(x)));
  // Rimes stand with rimes where there are enough.
  const near = same.filter((x) => (x.length > 1) === (g.length > 1));
  const rest = distract(graphemeKey(g), near.length >= options ? near : same, graphemeKey, options - 1 - Math.min(two.length, options - 1), rng);
  return {
    k: "pick", say: [T.find(g)], options: shuffle([g, ...two, ...rest].slice(0, options), rng), answer: g, right: [T.found(g)], wrong: T.again, here: T.hereSound(g),
    detail: g.length === 1 ? { vnletter: g } : { read: g }, area: "letters",
  };
}

function findTone(t: ToneId, unit: number, rng: Rng): PickCard {
  const all = (["huyen", "sac", "hoi", "nang", "nga"] as ToneId[]).filter((x) => x !== t);
  const known = all.filter((x) => knownAt(unit).tones.has(x));
  // Hỏi and ngã sound alike in the South; as marks they are named, so they can meet.
  const others = shuffle(known.length >= 2 ? known : all, rng).slice(0, 2);
  return { k: "pick", say: [T.findTone(t)], options: shuffle([t, ...others], rng).map((x) => TONE_MARK[x]), answer: TONE_MARK[t], right: [T.foundTone(t)], wrong: T.look, detail: { syllable: TONE_WORD[t] }, area: "letters" };
}

/** Syllables that were put together up to a unit. */
export const builtUpTo = (unit: number) => [...new Set(UNITS.slice(0, unit).flatMap((u) => u.build))];

/** Hear a syllable, pick how it is written. */
export function hearPick(word: string, unit: number, options: number, rng: Rng): PickCard {
  const s = parseSyllable(word);
  const pool = builtUpTo(unit).filter((w) => w !== word);
  // Words that share a part with the answer are the ones worth comparing.
  const close = pool.filter((w) => {
    const x = parseSyllable(w);
    return x.onset === s.onset || x.rime === s.rime;
  });
  const near = distract(soundKey(word), close, soundKey, options - 1, rng);
  const far = distract(soundKey(word), pool.filter((w) => !near.some((n) => soundKey(n) === soundKey(w))), soundKey, options - 1 - near.length, rng);
  return { k: "pick", say: [T.hear(word)], options: shuffle([word, ...near, ...far], rng), answer: word, right: [T.spelled(word)], wrong: T.again, here: T.hereWord(word), detail: { read: word }, area: "reading" };
}

/** Read a word, pick its picture. */
export function readPick(w: PicWord, options: number, rng: Rng, pool: PicWord[]): PickCard {
  const others = distract(w.group ?? w.emoji, pool.filter((x) => x.emoji !== w.emoji), (x) => x.group ?? x.emoji, options - 1, rng);
  return {
    k: "pick", say: [T.readPick], show: { type: "text", text: w.word }, pics: true, options: shuffle([w.emoji, ...others.map((x) => x.emoji)], rng), answer: w.emoji,
    right: [T.readRight(w.word)], wrong: T.look, here: T.herePicture(w.word), detail: { read: w.word }, area: "reading",
  };
}

/** A syllable with a piece missing: "_ò". */
function fillPick(word: string, part: string, unit: number, rng: Rng): PickCard {
  const s = parseSyllable(word);
  const onset = s.onset === part;
  const pool = [...knownAt(unit).graphemes].filter((g) => {
    if (g === part) return false;
    // Pieces of the same kind: consonants for the start, vowels and rimes for the rest.
    return isVowel(g) !== onset;
  });
  const extra = pool.length >= 2 ? [] : (onset ? ["b", "m", "c"] : ["a", "o", "e"]).filter((g) => g !== part && !pool.includes(g));
  const others = distract(graphemeKey(part), [...pool, ...extra], graphemeKey, 2, rng);
  return {
    k: "pick", say: [T.hear(word), T.fill], options: shuffle([part, ...others], rng), answer: part,
    show: { type: "fill", before: onset ? "" : s.onset, after: onset ? word.slice(s.onset.length) : "", full: word, emoji: undefined },
    right: [T.spelled(word)], wrong: T.again, detail: { read: word }, area: "reading",
  };
}
export const isVowel = (g: string) => /^[aăâeêioôơuưy]/.test(g);

/** Onset, rime and tone mark, in the order they go together. */
function pieces(word: string): string[] {
  const s = parseSyllable(word);
  return [s.onset, s.rime, TONE_MARK[s.tone]].filter(Boolean);
}

export function buildCard(word: string, unit: number, rng: Rng): BuildCard {
  const s = parseSyllable(word);
  const known = [...knownAt(unit).graphemes];
  const onsets = distract(graphemeKey(s.onset), known.filter((g) => !isVowel(g)), graphemeKey, 1, rng);
  const rimes = distract(graphemeKey(s.rime), known.filter(isVowel), graphemeKey, 1, rng);
  const tones = [...knownAt(unit).tones].filter((t) => t !== s.tone && t !== "ngang" && !(s.tone === "hoi" && t === "nga") && !(s.tone === "nga" && t === "hoi"));
  const wrongTone = s.tone !== "ngang" && tones.length ? [TONE_MARK[pick(tones, rng)]] : [];
  return { k: "build", word, pieces: pieces(word), tiles: shuffle([...pieces(word), ...onsets, ...rimes, ...wrongTone], rng), emoji: picWordsAt(unit).find((w) => w.word === word)?.emoji, addTone: unit <= DEMO_UNITS && s.tone !== "ngang" ? T.addTone(s.tone) : undefined };
}

// --- Numbers -----------------------------------------------------------------------------

const numbersNear = (n: number, lo: number, hi: number, count: number, rng: Rng) => {
  const near = shuffle([n - 2, n - 1, n + 1, n + 2, n + 3, n - 3].filter((x) => x >= lo && x <= hi), rng).slice(0, count - 1);
  return [n, ...near].sort((a, b) => a - b).map(String);
};

/** One question of a kind; `item` is what the report calls it. */
export function mathCard(p: MathPart, rng: Rng): PickCard {
  const c = mathQuestion(p, rng);
  return { ...c, here: T.hereSign[c.answer] ?? T.hereNumber(Number(c.answer)) };
}

function mathQuestion(p: MathPart, rng: Rng): PickCard {
  const base = { k: "pick" as const, area: "math" as const, wrong: T.mathAgain };
  const range = (lo: number, hi: number) => randInt(lo, hi, rng);
  switch (p.kind) {
    case "count":
    case "teen": {
      const n = range(p.lo, p.hi);
      const teen = p.kind === "teen";
      return { ...base, say: [T.count], show: { type: "dots", n }, options: numbersNear(n, teen ? 8 : 1, teen ? 20 : 10, teen ? 4 : 3, rng), answer: String(n), right: [T.counted(n)], detail: { answer: String(n) } };
    }
    case "find": {
      const n = range(p.lo, p.hi);
      return { ...base, wrong: T.again, say: [T.findNumber(n)], options: numbersNear(n, Math.min(p.lo, 1), Math.max(p.hi, 5), 4, rng), answer: String(n), right: [T.number(n)], detail: { answer: String(n) } };
    }
    case "next":
    case "prev": {
      const dir = p.kind === "next" ? 1 : -1;
      const n = dir === 1 ? range(p.lo, p.hi - 1) : range(p.lo + 1, p.hi);
      const a = n + dir;
      return {
        ...base, wrong: T.look, say: [dir === 1 ? T.next(n) : T.prev(n)], show: { type: "row", n, dir }, options: numbersNear(a, 0, 20, 3, rng), answer: String(a), right: [T.number(a)],
        detail: { math: p.hi > 10 ? "order20" : "order" },
      };
    }
    case "more":
    case "less": {
      const a = range(p.lo, p.hi);
      let b = range(p.lo, p.hi);
      while (b === a) b = range(p.lo, p.hi);
      const ans = p.kind === "more" ? Math.max(a, b) : Math.min(a, b);
      return { ...base, wrong: T.look, say: [p.kind === "more" ? T.more : T.less], options: [String(a), String(b)], answer: String(ans), right: [T.number(ans)], detail: { math: "compare" } };
    }
    case "sign": {
      const a = range(p.lo, p.hi);
      const b = rng() < 0.25 ? a : range(p.lo, p.hi);
      const ans = a > b ? ">" : a < b ? "<" : "=";
      return { ...base, say: [T.sign], show: { type: "sign", a, b }, options: [">", "=", "<"], answer: ans, right: [T.signRight[ans]], detail: { math: "compare" } };
    }
    case "split": {
      const n = range(p.lo, p.hi);
      const a = range(1, n - 1);
      return { ...base, say: [T.split(n, a)], show: { type: "split", n, a }, options: numbersNear(n - a, 1, 10, 3, rng), answer: String(n - a), right: [T.splitRight(n, a)], detail: { math: `split${n}` } };
    }
    case "add": {
      const n = range(p.lo, p.hi);
      const a = range(1, n - 1);
      const apples = rng() < 0.4;
      return {
        ...base, say: [apples ? SUM_TEXT.ask(a, n - a, "+") : T.add(a, n - a)], show: { type: "sum", a, b: n - a, op: "+", apples }, options: numbersNear(n, 1, 10, 3, rng), answer: String(n), right: [T.equals(n)],
        detail: { math: n <= 5 ? "add5" : "add10" },
      };
    }
    case "sub": {
      const n = range(p.lo, p.hi);
      const b = range(1, n - 1);
      const apples = rng() < 0.4;
      return {
        ...base, say: [apples ? SUM_TEXT.ask(n, b, "-") : T.sub(n, b)], show: { type: "sum", a: n, b, op: "-", apples }, options: numbersNear(n - b, 0, 10, 3, rng), answer: String(n - b), right: [T.equals(n - b)],
        detail: { math: n <= 5 ? "sub5" : "sub10" },
      };
    }
  }
}

/** Rounds of the parts, never the same question twice running. */
export function mathCards(parts: MathPart[], rng: Rng): PickCard[] {
  const out: PickCard[] = [];
  const key = (c?: PickCard) => (c ? JSON.stringify([c.say, c.show, c.answer]) : "");
  for (const p of parts)
    for (let i = 0; i < p.rounds; i++) {
      let c = mathCard(p, rng);
      for (let guard = 0; guard < 8 && key(c) === key(out.at(-1)); guard++) c = mathCard(p, rng);
      out.push(c);
    }
  return out;
}

// --- Steps ---------------------------------------------------------------------------------

/** How badly an item needs practice: missed and not yet known first, then newer ones; known ones now and then. */
function need(state: MasteryState | null, skill: "vnletters" | "reading", item: string, age: number, rng: Rng): number {
  const r = state?.skills[skill]?.[item];
  const weak = r && !r.knownAt ? 2 * Math.min(3, r.w) : 0;
  return weak + (r?.knownAt ? 0 : 2) + 3 / (age + 1) + rng() * 2;
}

function reviewCards(unit: number, state: MasteryState | null, rng: Rng): PickCard[] {
  // Lesson 1 has no day behind it (only its address opens the review there): its own letters are asked.
  const before = Math.max(1, unit - 1);
  const sounds = UNITS.slice(0, before)
    .flatMap((u) => u.graphemes.map((g) => ({ g, age: before - u.n })))
    .sort((x, y) => need(state, y.g.length === 1 ? "vnletters" : "reading", y.g, y.age, rng) - need(state, x.g.length === 1 ? "vnletters" : "reading", x.g, x.age, rng))
    .slice(0, 4)
    .map((x) => findSound(x.g, before, Math.min(4, 2 + Math.ceil(before / 5)), rng));
  const words = UNITS.slice(0, before)
    .flatMap((u) => u.build.map((w) => ({ w, age: before - u.n })))
    // A word built on two days is asked once.
    .filter((x, i, all) => all.findIndex((y) => y.w === x.w) === i)
    .sort((x, y) => need(state, "reading", y.w, y.age, rng) - need(state, "reading", x.w, x.age, rng))
    .slice(0, 4)
    .map((x) => hearPick(x.w, before, 3, rng));
  const out = [...sounds, ...words].filter((c) => c.options.length > 1);
  // Few words yet: the letters come round again.
  for (let i = 0; out.length < 6; i++) out.push(findSound(sounds[i % sounds.length].answer, before, 3, rng));
  return out;
}

const answerOf = (c?: Draft) => (c?.k === "pick" ? c.answer : "");

/**
 * Orders questions so the same answer never comes twice running: a child who
 * only has to tap the new letter again and again stops listening. When only
 * the same answer is left, `other` (a letter met before) goes in between.
 */
function mixed(cards: PickCard[], last: string, other: () => PickCard | null): PickCard[] {
  const left = [...cards];
  const out: PickCard[] = [];
  while (left.length) {
    const i = left.findIndex((c) => c.answer !== last);
    const card = i >= 0 ? left.splice(i, 1)[0] : (other() ?? left.shift()!);
    out.push(card);
    last = card.answer;
  }
  return out;
}

function soundCards(unit: number, rng: Rng): Draft[] {
  const u = UNITS[unit - 1];
  const old = shuffle([...knownAt(unit - 1).graphemes], rng);
  // A day with nothing new: the latest rimes and all the day's words, by ear.
  if (!u.graphemes.length && !u.tones.length)
    return [...shuffle(UNITS.slice(Math.max(0, unit - 11), unit).flatMap((x) => x.graphemes), rng).slice(0, 4).map((g) => findSound(g, unit, 4, rng)), ...u.build.map((w) => hearPick(w, unit, 4, rng))];
  const out: Draft[] = [];
  const more: PickCard[] = [];
  for (const g of u.graphemes) {
    const k = keyword(g);
    out.push({ k: "teach", big: g, emoji: k.emoji, word: k.written, say: [T.teach(g)] });
    out.push(findSound(g, unit, unit <= 2 ? 2 : 3, rng));
  }
  for (const t of u.tones) {
    out.push({ k: "teach", big: TONE_MARK[t], emoji: "", word: TONE_WORD[t], say: [T.teachTone(t), T.blend(TONE_WORD[t])], parts: [parseSyllable(TONE_WORD[t]).base, TONE_MARK[t]] });
    out.push(findTone(t, unit, rng));
  }
  for (const g of shuffle(u.graphemes, rng)) more.push(findSound(g, unit, unit <= 2 ? 3 : 4, rng));
  for (const t of shuffle(u.tones, rng)) more.push(findTone(t, unit, rng));
  if (unit === 1) more.push(findSound("a", unit, 4, rng));
  // The new sound inside a syllable.
  const withNew = u.build.filter((w) => {
    const s = parseSyllable(w);
    return u.graphemes.includes(s.onset) || u.graphemes.includes(s.rime);
  });
  for (const w of withNew.slice(0, 2)) {
    const s = parseSyllable(w);
    more.push(fillPick(w, u.graphemes.includes(s.onset) ? s.onset : s.rime, unit, rng));
  }
  if (unit >= 3) for (const w of u.build.slice(-2)) more.push(hearPick(w, unit, 3, rng));
  return [...out, ...mixed(more, answerOf(out.at(-1)), () => (old.length ? findSound(old.pop()!, unit, 3, rng) : null))];
}

function buildCards(unit: number, rng: Rng): Draft[] {
  const u = UNITS[unit - 1];
  const older = shuffle(builtUpTo(unit - 1).filter((w) => !u.build.includes(w)), rng);
  const build = [...u.build, ...older].slice(0, 5).map((w) => buildCard(w, unit, rng));
  const fresh = newPicWords(unit);
  const all = picWordsAt(unit);
  const old = shuffle(all.filter((w) => !fresh.includes(w)), rng);
  const pool = all.length >= 4 ? all : picWordsAt(6);
  const read = [...shuffle(fresh, rng), ...old].slice(0, unit <= 2 ? 1 : 3).map((w) => readPick(w, 3, rng, pool));
  // The first days have few words: look for the letters once more.
  const letters = [...knownAt(unit).graphemes];
  const more = Array.from({ length: Math.max(0, 6 - build.length - read.length) }, (_, i) => findSound(letters[i % letters.length], unit, 3, rng));
  const shown = unit <= DEMO_UNITS ? demoWord(u) : "";
  const demo: Draft[] = shown ? [{ k: "teach", big: "", emoji: "", word: shown, say: [T.demo, T.blend(shown)], parts: pieces(shown) }] : [];
  return [...demo, ...build, ...more, ...read, ...(u.sentence ? [{ k: "say" as const, text: u.sentence, intro: true }] : [])];
}

function storyCards(week: number, rng: Rng): Draft[] {
  const s = WEEKS[week - 1].story;
  return [
    ...s.pages.map((p): SayCard => ({ k: "say", text: p.text, scene: p.scene, intro: false })),
    // The question is heard, so it tests the story and not the reading of the question.
    { k: "pick", say: [T.ask(s.ask)], pics: true, options: shuffle(s.options, rng), answer: s.answer, right: [T.yes], wrong: T.look, detail: { story: String(week) }, area: "reading" },
  ];
}

/** Ten questions on the week just finished. */
export function checkCards(week: number, rng: Rng): PickCard[] {
  const units = UNITS.slice((week - 1) * 5, week * 5);
  const last = week * 5;
  const sounds = shuffle(units.flatMap((u) => u.graphemes), rng).slice(0, 3).map((g) => findSound(g, last, 3, rng));
  const words = shuffle([...new Set(units.flatMap((u) => u.build))], rng).slice(0, 2).map((w) => hearPick(w, last, 3, rng));
  const pics = shuffle(units.flatMap((u) => newPicWords(u.n)), rng).slice(0, 1).map((w) => readPick(w, 3, rng, picWordsAt(Math.max(6, last))));
  const parts = shuffle(units.flatMap((u) => u.math), rng);
  const math = Array.from({ length: 10 - sounds.length - words.length - pics.length }, (_, i) => mathCard(parts[i % parts.length], rng));
  return [...sounds, ...words, ...pics, ...math];
}

/** The same kind of ten questions before week one, half way and at the end, so the three results compare. */
export function testCards(rng: Rng): PickCard[] {
  const letters = shuffle(["b", "o", "m", "t", "h", "đ", "g", "e", "n", "v"], rng).slice(0, 3).map((g) => findSound(g, 30, 4, rng));
  const all = picWordsAt(60);
  const easy = shuffle(["cá", "bò", "gà", "xe", "thỏ", "nhà"], rng).slice(0, 2);
  const rime = pick(["mèo", "voi", "cam", "sách"], rng);
  const read = [...easy, rime].map((w) => readPick(all.find((x) => x.word === w)!, 4, rng, all));
  const math: MathPart[] = [
    { kind: "count", lo: 6, hi: 10, rounds: 1 },
    { kind: "sign", lo: 1, hi: 10, rounds: 1 },
    { kind: "split", lo: 5, hi: 6, rounds: 1 },
    { kind: "add", lo: 5, hi: 9, rounds: 1 },
  ];
  return [...letters, ...read, ...mathCards(math, rng)];
}

export function cardsFor(step: Exclude<StepId, "path-write">, lesson: number, state: MasteryState | null, rng: Rng = Math.random): Card[] {
  const { week, lastUnit, unit } = lessonPlace(lesson);
  const make = (): Draft[] => {
    switch (step) {
      case "path-review":
        return unit ? reviewCards(unit.n, state, rng) : reviewCards(lastUnit + 1, state, rng);
      case "path-sound":
        return soundCards(lastUnit, rng);
      case "path-build":
        return buildCards(lastUnit, rng);
      case "path-math":
        return mathCards(UNITS[lastUnit - 1].math, rng);
      case "path-story":
        return storyCards(week, rng);
      case "path-check":
        return checkCards(week, rng);
      case "path-test":
        return testCards(rng);
    }
  };
  return make().map((c) => ({ ...c, lesson }));
}
