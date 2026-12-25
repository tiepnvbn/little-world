import { describe, expect, it } from "vitest";
import { withAsked } from "@/game-engine/asked";
import type { Asked } from "@/game-engine/deck";
import { seeded, type Rng } from "@/game-engine/random";
import type { PlayLevel } from "@/game-engine/types";
import { buildFindRounds, findConfig } from "@/games/alphabet/logic";
import { animalConfig, buildAnimalRounds } from "@/games/animal-sounds/logic";
import { ANIMALS } from "@/games/animal-sounds/data";
import { bearConfig, buildBearRounds } from "@/games/bear-says/logic";
import { MOVES } from "@/games/bear-says/data";
import { buildColorRounds, colorConfig, colorKey } from "@/games/color-matching/logic";
import { COLORS, OBJECTS } from "@/games/color-matching/data";
import { buildCompareRounds, compareConfig, compareKeys, COMPARE_EMOJI } from "@/games/compare/logic";
import { buildCountRounds, countConfig, countKeys } from "@/games/counting/logic";
import { buildDotsRounds, dotsConfig } from "@/games/dots/logic";
import { DOT_SHAPES } from "@/games/dots/shapes";
import { BLEND_WORDS } from "@/games/english/blend";
import { blendConfig, buildBlendRounds, buildQuizRounds, quizConfig, quizKeys } from "@/games/english/logic";
import { floatRounds, jobRounds, JOBS, kindRounds, SITUATIONS, THINGS } from "@/games/explore/data";
import { buildFeelingsRounds, feelingsConfig, feelingsKey } from "@/games/feelings/logic";
import { BASES, count20Rounds, letterRounds, tonesFor, toneRounds, VN_LETTERS } from "@/games/grade1/data";
import { READ_WORDS, readRounds, sumKey, sumRounds } from "@/games/grade1/more";
import { buildBoards as memoryBoards, memoryConfig } from "@/games/memory/logic";
import { buildOddRounds, oddConfig, oddKeys } from "@/games/odd-one/logic";
import { PAIRS } from "@/games/pairs/data";
import { buildPairsRounds, pairsConfig } from "@/games/pairs/logic";
import { buildPatternRounds, patternConfig, patternKeys } from "@/games/pattern/logic";
import { buildHalvesRounds, buildPieceRounds, buildSliceRounds, halvesConfig, pieceConfig, pieceKeys, sliceConfig, sliceKeys } from "@/games/picture-match/logic";
import { buildPositionRounds, positionConfig, positionKey } from "@/games/position/logic";
import { TOOLS } from "@/games/riddle/data";
import { buildRiddleRounds, riddleConfig } from "@/games/riddle/logic";
import { buildShoppingList, SHOP_ITEMS } from "@/games/roleplay/shop/script";
import { DEEDS } from "@/games/safety/data";
import { buildSafetyRounds, safetyRounds } from "@/games/safety/logic";
import { SEQ_STORIES } from "@/games/sequence/data";
import { buildSeqRounds, seqConfig } from "@/games/sequence/logic";
import { buildShadowRounds, shadowConfig, SHADOW_ANIMALS } from "@/games/shadow/logic";
import { calmRounds, giveRounds, GIFTS, MIRROR_PICS, mirrorRounds, PACK_THINGS, packRounds, rhymeKeys, rhymeRounds, RHYMES, shareKeys, shareRounds, UPSETS } from "@/games/skills/data";
import { buildSortRounds, sortConfig, sortKeys } from "@/games/sorting/logic";
import { comfortRounds, SORROWS } from "@/games/toddler/data";
import { buildTraceRounds, traceConfig } from "@/games/tracing/logic";
import { buildWeatherRounds, weatherConfig, weatherKeys } from "@/games/weather/logic";

const LEVELS: PlayLevel[] = [2, 3, 4, 5, 6];

interface Game {
  /** One play: for each round its keys; the first one is the question itself. */
  play(level: PlayLevel, rng: Rng, asked: Asked): string[][];
  /** How many different questions this level has. */
  pool(level: PlayLevel): number;
}
const game = <R>(build: (l: PlayLevel, rng: Rng, asked: Asked) => R[], keys: (r: R) => string | string[], pool: Game["pool"]): Game => ({
  play: (l, rng, asked) => build(l, rng, asked).map((r) => [keys(r)].flat()),
  pool,
});
/** The question is the second key: the first only spreads the rounds over topics. */
const second = <R>(keys: (r: R) => string[]) => (r: R) => keys(r).reverse();
const same = (id: string) => id;

const GAMES: Record<string, Game> = {
  dots: game((l, rng, a) => buildDotsRounds(dotsConfig(l), rng, a), (r) => r.shape, (l) => DOT_SHAPES.filter((s) => s.dots.length >= dotsConfig(l).minDots && s.dots.length <= dotsConfig(l).maxDots).length),
  sequence: game((l, rng, a) => buildSeqRounds(seqConfig(l), rng, a), (r) => r.story, (l) => SEQ_STORIES.filter((s) => s.steps.length <= seqConfig(l).maxSteps).length),
  tracing: game((l, rng, a) => buildTraceRounds(traceConfig(l), rng, a), same, (l) => traceConfig(l).pool.length),
  "find-letter": game((l, rng, a) => buildFindRounds(findConfig(l), rng, a), (r) => r.answer, (l) => findConfig(l).pool.length),
  "animal-sounds": game((l, rng, a) => buildAnimalRounds(animalConfig(l), rng, a), (r) => r.answer, () => ANIMALS.length),
  shadow: game((l, rng, a) => buildShadowRounds(shadowConfig(l), rng, a), (r) => r.answer, () => SHADOW_ANIMALS.length),
  pairs: game((l, rng, a) => buildPairsRounds(pairsConfig(l), rng, a), (r) => r.pair, () => PAIRS.length),
  riddle: game((l, rng, a) => buildRiddleRounds(riddleConfig(l), rng, a), (r) => r.answer, () => TOOLS.length),
  "bear-says": game((l, rng, a) => buildBearRounds(bearConfig(l), rng, a), (r) => r.move, () => MOVES.length),
  safety: game((l, rng, a) => buildSafetyRounds(safetyRounds(l), rng, a), same, () => 2 * Math.min(DEEDS.filter((d) => d.good).length, DEEDS.filter((d) => !d.good).length)),
  sorting: game((l, rng, a) => buildSortRounds(sortConfig(l), rng, a), second(sortKeys), () => 96),
  "odd-one": game((l, rng, a) => buildOddRounds(oddConfig(l), rng, a), second(oddKeys), () => 96),
  pattern: game((l, rng, a) => buildPatternRounds(patternConfig(l), rng, a), second(patternKeys), (l) => (l === 2 ? 60 : 200)),
  colors: game((l, rng, a) => buildColorRounds(colorConfig(l), rng, a), colorKey, (l) => (colorConfig(l).objects ? OBJECTS : COLORS).length - 1),
  halves: game((l, rng, a) => buildHalvesRounds(halvesConfig(l), rng, a), (r) => r.object, () => OBJECTS.length),
  slices: game((l, rng, a) => buildSliceRounds(sliceConfig(l), rng, a), sliceKeys, () => 90),
  pieces: game((l, rng, a) => buildPieceRounds(pieceConfig(l), rng, a), pieceKeys, () => 64),
  feelings: game((l, rng, a) => buildFeelingsRounds(feelingsConfig(l), rng, a), feelingsKey, (l) => feelingsConfig(l).feelings.length + 2 * feelingsConfig(l).stories),
  compare: game((l, rng, a) => buildCompareRounds(compareConfig(l), rng, a), second((r) => ["", ...compareKeys(r)]), () => COMPARE_EMOJI.length),
  weather: game((l, rng, a) => buildWeatherRounds(weatherConfig(l), rng, a), weatherKeys, (l) => (l <= 4 ? 20 : 2 * weatherConfig(l).rounds - 4)), // two things a round, and rain has only four
  position: game((l, rng, a) => buildPositionRounds(positionConfig(l), rng, a), positionKey, (l) => 10 * positionConfig(l).spots.length),
  counting: game((l, rng, a) => buildCountRounds(countConfig(l), rng, [], a), countKeys, () => 30),
  words: game((l, rng, a) => buildQuizRounds(quizConfig(l), rng, a), second(quizKeys), () => 40),
  blending: game((l, rng, a) => buildBlendRounds(blendConfig(l), rng, a), (r) => r.answer, () => BLEND_WORDS.length),
  "vn-letters": game(letterRounds, (r) => r.answer, () => VN_LETTERS.length),
  tones: game(toneRounds, (r) => r.answer, (l) => BASES.length * tonesFor(l).length),
  "count-20": game(count20Rounds, (r) => r.answer, (l) => (l <= 3 ? 8 : l === 4 ? 9 : 10)),
  "read-words": game(readRounds, (r) => r.word, () => READ_WORDS.length),
  sums: game(sumRounds, sumKey, (l) => (l <= 4 ? 10 : 90)),
  kindness: game(kindRounds, (r) => r.situation, () => SITUATIONS.length),
  "sink-float": game(floatRounds, (r) => r.thing, () => THINGS.length),
  jobs: game(jobRounds, (r) => r.answer, () => JOBS.length),
  give: game((l, rng, a) => giveRounds(l, rng, a).flatMap((r) => r.steps), (s) => s.gift, () => GIFTS.length),
  pack: game((l, rng, a) => packRounds(l, rng, a).flatMap((r) => r.need), same, () => PACK_THINGS.length),
  memory: game((l, rng, a) => memoryBoards(memoryConfig(l), rng, [], a).flatMap((b) => [...new Set(b.cards)]), same, () => ANIMALS.length),
  rhyme: game((l, rng, a) => rhymeRounds(l, "vi", rng, a), rhymeKeys, () => RHYMES.vi.length),
  share: game(shareRounds, shareKeys, (l) => (l <= 3 ? 4 : l <= 5 ? 6 : 7)),
  calm: game(calmRounds, (r) => r.upset, () => UPSETS.length),
  mirror: game(mirrorRounds, (r) => r.pic, (l) => (l <= 4 ? MIRROR_PICS.filter((p) => !p.big).length : l === 5 ? 6 : MIRROR_PICS.filter((p) => p.big).length)),
  comfort: game(comfortRounds, (r) => r.answer, () => SORROWS.length),
  shopping: game((l, rng, a) => buildShoppingList(l, rng, a), same, () => SHOP_ITEMS.length),
};

/** Plays a game over and over like a child tapping "play again"; the questions of each play. */
function replays(g: Game, levels: PlayLevel[], seed: number): string[][] {
  const rng = seeded(seed);
  let asked: string[] = [];
  return levels.map((l) => {
    const rounds = g.play(l, rng, asked);
    for (const keys of rounds) asked = withAsked(asked, keys);
    return rounds.map((keys) => keys[0]);
  });
}

describe("play again", () => {
  for (const [id, g] of Object.entries(GAMES))
    it(`${id}: brings other questions than the play before, as far as there are any`, () => {
      for (const l of LEVELS)
        for (let seed = 0; seed < 8; seed++) {
          const plays = replays(g, Array<PlayLevel>(10).fill(l), seed);
          for (let i = 1; i < plays.length; i++) {
            const again = new Set(plays[i].filter((q) => plays[i - 1].includes(q))).size;
            const forced = Math.max(0, 2 * plays[i].length - g.pool(l));
            expect(again, `level ${l}, play ${i}: ${plays[i - 1]} then ${plays[i]}`).toBeLessThanOrEqual(forced);
          }
        }
    });

  it("has enough for two plays without a repeat, at every level", () => {
    for (const id of ["animal-sounds", "shadow", "halves", "blending", "calm", "mirror", "compare", "rhyme", "give", "pack"])
      for (const l of LEVELS) expect(GAMES[id].pool(l), `${id}, level ${l}`).toBeGreaterThanOrEqual(2 * GAMES[id].play(l, seeded(1), []).length);
    // From age 4 the colour game sorts things; before that it is plain balloons in seven colours.
    for (const l of [4, 5, 6] as const) expect(GAMES.colors.pool(l), `colors, level ${l}`).toBeGreaterThanOrEqual(2 * GAMES.colors.play(l, seeded(1), []).length);
  });

  it("never opens with the question the last play ended on", () => {
    for (const id of ["dots", "animal-sounds", "find-letter", "calm", "halves"])
      for (const l of LEVELS) {
        const plays = replays(GAMES[id], Array<PlayLevel>(20).fill(l), 3);
        for (let i = 1; i < plays.length; i++) expect(plays[i][0], id).not.toBe(plays[i - 1].at(-1));
      }
  });
});
