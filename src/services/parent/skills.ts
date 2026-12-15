import { DOMAINS, ageFit, type Domain } from "@/game-engine/registry";
import type { GameProgress } from "@/game-engine/progress";
import type { AgeGroup, GameDefinition } from "@/game-engine/types";
import { dayKey, type ActivityLog } from "./activity";

/** A week counts as "played" in an area from one minute on. */
const PLAYED_SECS = 60;

export interface AreaReport {
  domain: Domain;
  /** Seconds played in this area over the last seven days. */
  weekSeconds: number;
  /** Games of this area that suit the child's age, and how many of them the child has ever finished or started. */
  games: number;
  tried: number;
  /** Best stars summed over those games, out of 3 per game. */
  stars: number;
  maxStars: number;
  /** A game to try next: best fit for the age first, then the least played. */
  suggest?: GameDefinition;
}

/**
 * The skills board for parents: for each of the five areas, how much the child
 * played this week, how many of the area's games they have tried, and their
 * stars. Only games that suit the child's age count.
 */
export function skillsReport(
  log: ActivityLog,
  progress: Record<string, GameProgress>,
  games: GameDefinition[],
  age: AgeGroup,
  now: Date,
): AreaReport[] {
  const week = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    week.add(dayKey(d));
  }
  const weekSecs = new Map<string, number>();
  for (const [k, day] of Object.entries(log)) {
    if (!week.has(k)) continue;
    for (const [g, s] of Object.entries(day.games)) weekSecs.set(g, (weekSecs.get(g) ?? 0) + s);
  }

  return DOMAINS.map((domain) => {
    const mine = games.filter((g) => g.domain === domain.id && ageFit(g, age) > 0);
    const plays = (g: GameDefinition) => progress[g.id]?.plays ?? 0;
    const suggest = [...mine].sort((a, b) => ageFit(b, age) - ageFit(a, age) || plays(a) - plays(b))[0];
    return {
      domain,
      weekSeconds: mine.reduce((n, g) => n + (weekSecs.get(g.id) ?? 0), 0),
      games: mine.length,
      tried: mine.filter((g) => plays(g) > 0 || (progress[g.id]?.completions ?? 0) > 0).length,
      stars: mine.reduce((n, g) => n + (progress[g.id]?.bestStars ?? 0), 0),
      maxStars: mine.length * 3,
      suggest,
    };
  });
}

/** Areas with games for the child that they did not play this week. */
export const missedAreas = (report: AreaReport[]) => report.filter((a) => a.games > 0 && a.weekSeconds < PLAYED_SECS);
