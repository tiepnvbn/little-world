import { DOMAINS, GAMES, domainGames, getGame, isRecommended } from "./registry";
import type { LangMode } from "@/i18n/lang";
import { PLACES, WORLD_GAME_IDS, isGameFree, layerHref, type Layer, type Place } from "./world";
import type { AgeGroup, GameDefinition } from "./types";

/**
 * "Hôm nay chơi gì": one suggestion a day, so the child is one tap away from
 * playing. Each week has a place of the week; the days walk through its
 * layers (learn the words, find them, act it out) with a skill game and a
 * creative day in between. Deterministic for a given date, so the card does
 * not change when the home screen is reopened.
 */
export type TodayPick =
  | { kind: "place"; place: Place; layer: Layer; gameId: string; href: string }
  | { kind: "game"; game: GameDefinition; href: string };

/** Sunday..Saturday. */
const PLAN: ("learn" | "find" | "play" | "skill" | "creative")[] = ["play", "learn", "find", "skill", "play", "find", "creative"];

/** Whole weeks since Monday 2024-01-01, in local time. */
export function weekIndex(d: Date): number {
  const start = new Date(2024, 0, 1);
  const days = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start.getTime()) / 86400000);
  return Math.floor(days / 7);
}

/**
 * Whether a place suits the age: its first lesson is not meant for older children
 * (a two-year-old gets My Home and My Body, not the clinic's thermometer and crutches).
 */
export function placeSuits(p: Place, age: AgeGroup): boolean {
  const g = p.learn ? getGame(p.learn) : undefined;
  if (!g) return false;
  const lo = g.bestAge?.[0] ?? g.minAge;
  return age >= lo;
}

/** The place of the week among those the family can open and that suit the age. */
export function placeOfWeek(d: Date, open: (p: Place) => boolean, age?: AgeGroup): Place {
  const list = PLACES.filter((p) => !p.soon && p.learn && open(p) && (age == null || placeSuits(p, age)));
  const pool = list.length ? list : PLACES.filter((p) => p.free);
  return pool[weekIndex(d) % pool.length];
}

/**
 * `open` says which places the family can open; `pack` whether the full pack
 * (or the free week) is open, which also opens the pack's games. Without it,
 * defaults to "only when every place is open".
 */
export function todayPick(d: Date, age: AgeGroup, open: (p: Place) => boolean, pack = PLACES.every(open), lang: LangMode = "vi"): TodayPick {
  const week = weekIndex(d);
  const place = placeOfWeek(d, open, age);
  const step = PLAN[d.getDay()];
  if (step === "learn" || step === "find" || step === "play") {
    // A place without that layer falls back to finding its words; two-year-olds skip the
    // role-play stories (long English dialogues) and find the words instead.
    const want = step === "play" && age <= 2 ? "find" : step;
    const layer: Layer = place[want] ? want : place.find ? "find" : "learn";
    return { kind: "place", place, layer, gameId: place[layer]!, href: layerHref(place, layer)! };
  }
  // "Ready for school" is always read in Vietnamese: not offered to families who picked English.
  const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id) && (pack || isGameFree(g.id)))
    .filter((g) => isRecommended(g, age))
    .filter((g) => lang !== "en" || g.domain !== "school");
  // Creative day plays music or art; the skill day walks through the other areas week by week.
  const areas = DOMAINS.filter((a) => (step === "creative") === (a.id === "arts"))
    .map((a) => domainGames(corner, a.id, age))
    .filter((l) => l.length);
  const list = areas.length ? areas[week % areas.length] : GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id) && (pack || isGameFree(g.id)));
  // Best-age games come first in each list; rotate through them over the weeks.
  const best = list.filter((g) => g.bestAge && age >= g.bestAge[0] && age <= g.bestAge[1]);
  const pool = best.length ? best : list;
  const game = pool[Math.floor(week / Math.max(1, areas.length)) % pool.length];
  return { kind: "game", game, href: `/games/${game.id}` };
}
