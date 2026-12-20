import { DOMAINS, GAMES, ageFit } from "./registry";
import { WORLD_GAME_IDS } from "./world";
import { isStaged, stagePath } from "./stages";
import { lastStarsOf } from "./cardStatus";
import type { ProgressMap } from "./progress";
import type { AgeGroup, GameDefinition } from "./types";
import type { LangMode } from "@/i18n/lang";
import { SKILL_RULES, type MasteryState } from "@/services/parent/mastery";

/**
 * "Chơi tiếp": the game to open when the app starts, from what the child
 * played before, so they are playing within a few seconds:
 * 1. continue: the game played last, when it still has stages to clear;
 * 2. practice: the skill with the most things still being learnt, or the
 *    game played last that went badly (1 star);
 * 3. new: a game from the area the child has played least.
 * Only skill-corner games that suit the child's age and that the family can open.
 */
export type NextUpReason = "continue" | "practice" | "new";

export interface NextUp {
  game: GameDefinition;
  reason: NextUpReason;
}

/** Continue a game only if it was played in the last few days. */
const CONTINUE_DAYS = 3;
/** A skill needs practice from this many things still being learnt. */
const LEARNING_MIN = 3;

export function nextUp(
  progress: ProgressMap,
  mastery: MasteryState,
  age: AgeGroup,
  canOpen: (id: string) => boolean,
  now: number,
  lang: LangMode = "vi",
): NextUp | null {
  // "Ready for school" is always in Vietnamese: never suggested to families who picked English.
  const pool = GAMES.filter(
    (g) => !WORLD_GAME_IDS.has(g.id) && ageFit(g, age) > 0 && canOpen(g.id) && (lang !== "en" || g.domain !== "school"),
  );
  if (!pool.length) return null;
  const plays = (g: GameDefinition) => (progress[g.id]?.plays ?? 0) + (progress[g.id]?.completions ?? 0);

  // 1. The game played last, if recent and not finished.
  const recent = pool
    .filter((g) => progress[g.id]?.lastPlayedAt && now - Date.parse(progress[g.id]!.lastPlayedAt!) < CONTINUE_DAYS * 86400000)
    .sort((a, b) => (progress[b.id]!.lastPlayedAt! > progress[a.id]!.lastPlayedAt! ? 1 : -1));
  const last = recent[0];
  if (last && isStaged(last) && (progress[last.id]?.stagesCleared ?? 0) < stagePath(age).length) return { game: last, reason: "continue" };
  if (last && lastStarsOf(progress[last.id]) === 1) return { game: last, reason: "practice" };

  // 2. The skill with the most things still being learnt.
  const weak = SKILL_RULES.map((r) => ({
    rule: r,
    learning: Object.values(mastery.skills[r.id] ?? {}).filter((x) => !x.knownAt && x.w > 0).length,
  }))
    .filter((s) => s.learning >= LEARNING_MIN)
    .sort((a, b) => b.learning - a.learning);
  for (const { rule } of weak) {
    const game = pool.find((g) => rule.games.includes(g.id) && g.id !== last?.id);
    if (game) return { game, reason: "practice" };
  }

  // 3. A new game from the area played least (best age fit, then least played).
  const areas = DOMAINS.map((d) => ({ list: pool.filter((g) => g.domain === d.id), played: 0 }))
    .filter((a) => a.list.length)
    .map((a) => ({ ...a, played: a.list.reduce((n, g) => n + plays(g), 0) }))
    .sort((a, b) => a.played - b.played);
  for (const { list } of areas) {
    const game = [...list].filter((g) => g.id !== last?.id).sort((a, b) => plays(a) - plays(b) || ageFit(b, age) - ageFit(a, age))[0];
    if (game) return { game, reason: "new" };
  }
  return null;
}
