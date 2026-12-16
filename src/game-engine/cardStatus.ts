import type { GameProgress, ProgressMap } from "./progress";
import type { AgeGroup } from "./types";
import { stagePath } from "./stages";

/**
 * What a game card on the home screen shows about the child's own play, so
 * the child can tell at a glance which games they have played, how far they
 * got and how well it went:
 * - `percent`: stages cleared for staged games (null for free play)
 * - `tone`: how the last play went: perfect (3 stars), good (2), try again (1)
 * - the most recently played game is marked "just played" (see `lastPlayed`).
 */
export type Tone = "perfect" | "good" | "try";

export const TONE_COLOR: Record<Tone, string> = { perfect: "#16A34A", good: "#F59E0B", try: "#0EA5E9" };

export interface CardStatus {
  played: boolean;
  percent: number | null;
  tone: Tone | null;
}

export function lastStarsOf(p: GameProgress | undefined): number | null {
  if (!p) return null;
  if (p.lastStars) return p.lastStars;
  const recent = p.recentStars ?? [];
  if (recent.length) return recent[recent.length - 1];
  return p.completions > 0 ? p.bestStars || null : null;
}

export function toneOf(stars: number | null): Tone | null {
  if (stars == null) return null;
  return stars >= 3 ? "perfect" : stars >= 2 ? "good" : "try";
}

export function cardStatus(p: GameProgress | undefined, age: AgeGroup, staged: boolean): CardStatus {
  const played = !!p && (p.plays > 0 || p.completions > 0);
  const slots = stagePath(age).length;
  const percent = staged && played ? Math.round((Math.min(slots, p?.stagesCleared ?? 0) / slots) * 100) : null;
  return { played, percent, tone: toneOf(lastStarsOf(p)) };
}

/** The game played most recently, among `ids` (null if none). */
export function lastPlayed(progress: ProgressMap, ids: string[]): string | null {
  let best: string | null = null;
  let at = "";
  for (const id of ids) {
    const t = progress[id]?.lastPlayedAt;
    if (t && t > at) {
      at = t;
      best = id;
    }
  }
  return best;
}
