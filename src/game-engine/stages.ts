import type { AgeGroup, GameDefinition, PlayLevel } from "./types";
import { PATH_GAME_IDS, WORLD_GAME_IDS } from "./world";

/**
 * Stages: each skills-corner game is a short path of stages for the child's
 * age, from a warm-up a level below to one a level above ("5+ nâng cao" for
 * 5-year-olds). Clearing a stage (2 stars or more) opens the next one and
 * gives a sticker for the album. Games are never locked, only later stages.
 */
const PATHS: Record<AgeGroup, PlayLevel[]> = {
  2: [2, 2, 3],
  3: [2, 3, 3, 4],
  4: [3, 4, 4, 5],
  5: [4, 5, 5, 6, 6],
};

/** Free-play games without rounds to clear. */
const FREE_PLAY = new Set(["drawing", "xylophone", "abc", "dress-up", "stories", "kitchen", "episodes", ...PATH_GAME_IDS]);

export const isStaged = (g: Pick<GameDefinition, "id">) => !WORLD_GAME_IDS.has(g.id) && !FREE_PLAY.has(g.id);

export const stagePath = (age: AgeGroup): PlayLevel[] => PATHS[age];

/** The stage to play next: the first one not cleared yet, or the last. */
export const currentStage = (cleared: number, age: AgeGroup) => Math.min(cleared, PATHS[age].length - 1);

/** Level for a stage; one easier while the child is struggling (adaptive step -1). */
export function stageLevel(age: AgeGroup, stage: number, ageStep: number, adaptive: boolean): PlayLevel {
  const level = PATHS[age][Math.min(stage, PATHS[age].length - 1)];
  return (adaptive && ageStep < 0 ? Math.max(2, level - 1) : level) as PlayLevel;
}

export const STAGE_STARS = 2;

/** Stages cleared after a play: the frontier stage opens the next with 2 stars or more. */
export function afterStage(cleared: number, stage: number, stars: number, age: AgeGroup): number {
  if (stars < STAGE_STARS || stage !== cleared || cleared >= PATHS[age].length) return cleared;
  return cleared + 1;
}

/** Sticker pool, Unicode 6–11 so older tablets show them. */
export const STICKERS = [
  "🦄", "🐬", "🦋", "🐞", "🌈", "🍭", "🎈", "🚀", "🦖", "🐙", "🦊", "🐼", "🐨", "🦁", "🐯", "🐸", "🐵", "🦉", "🐢", "🦀",
  "🐳", "🍉", "🍓", "🍩", "🧁", "🍪", "🌻", "🌟", "⚽", "🏀", "🎨", "🎸", "🎺", "🚂", "🚁", "⛵", "🏰", "🎠", "🎡", "🧸",
  "👑", "💎", "🌙", "☀️", "❄️", "🍄", "🌵", "🐝", "🦒", "🦓",
];

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** The sticker a stage of a game gives. */
export const stickerFor = (gameId: string, stage: number) => STICKERS[(hash(gameId) + stage * 11) % STICKERS.length];
