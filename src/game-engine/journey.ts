"use client";

import { useSyncExternalStore } from "react";
import type { LangMode } from "@/i18n/lang";
import { readKey, removeKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import { SKILL_RULES, type MasteryState } from "@/services/parent/mastery";
import { openLegGift } from "@/services/comeback/companion";
import { DOMAINS, GAMES, ageFit, domainGames, getGame, isRecommended } from "./registry";
import { LAYERS, PATH_GAME_IDS, PLACES, WORLD_GAME_IDS, isGameFree, layerHref, placeOfGame } from "./world";
import { isStaged, stagePath } from "./stages";
import type { ProgressMap } from "./progress";
import { EPISODE_STOP, advanceTrip, clearTrip, getTrip, replaceRest, startTrip, type Trip, type TripStop } from "./trip";
import type { AgeGroup, DomainId, GameDefinition } from "./types";

/**
 * The journey: the map on the home screen. It is walked in legs ("chặng") of a
 * few stops, about 15 minutes each. Every stop is another kind of play and offers
 * two games of that kind, one of them is played, and the leg ends with an
 * episode and a gift. Only one stop shines at a time, so there is nothing to
 * search for; the games met on the way move into the play corner ("Góc chơi"),
 * where the child picks freely.
 *
 * A leg is made when it starts, from what the child did so far: games not met yet
 * come first, a game left half way comes back later, one the child plays
 * again and again comes back sooner. Nothing is failed and nothing is lost:
 * leaving a game still opens the next stop.
 */
export interface Journey {
  v: 1;
  /** Legs finished. */
  done: number;
  /** How often a game was offered (½) or played (1) at a stop; places count per layer, by address. */
  seen: Record<string, number>;
  /** How often a game was left before its end. */
  left: Record<string, number>;
  /** The leg finished last, for the finish line. */
  last?: FinishedLeg;
}

export interface FinishedLeg {
  leg: number;
  stops: TripStop[];
  stars: number[];
  /** The gift sticker. */
  gift: string;
  /** A game this leg put in the play corner, to be shown at the finish line. */
  opened?: string;
}

export const EMPTY_JOURNEY: Journey = { v: 1, done: 0, seen: {}, left: {} };

/** What the kinds of play at a stop are drawn from. */
type Topic = "active" | "think" | "talk" | "world" | "school";
const TOPIC_DOMAINS: Record<Topic, DomainId[]> = {
  active: ["movement", "arts"],
  think: ["thinking"],
  talk: ["language"],
  // Feelings and good habits, together with the places of "Thế giới của bé".
  world: ["feelings"],
  school: ["school"],
};

/** Games that are never a stop: open-ended corners, the calm story shelf, and the microphone game (a parent turns the mic on). */
const NOT_A_STOP = new Set(["dress-up", "stories", "drawing", "kitchen", "speak", EPISODE_STOP.id]);

/** What the very first stop is chosen from: moving and music, short and hard to get wrong. */
const LIVELY = new Set(["bear-says", "songs", "xylophone", "pop-bubbles", "roll-ball"]);

/** Everything a leg is made from. */
export interface LegContext {
  age: AgeGroup;
  lang: LangMode;
  /** The full pack (or the free week) is open. */
  pack: boolean;
  /** The day's lesson of the twelve-week path stands first on the map, so the leg itself is shorter. */
  lesson: boolean;
  progress: ProgressMap;
  /** Games that train something the child is still learning (see `weakGames`). */
  practice?: ReadonlySet<string>;
}

/**
 * The kinds of play of a leg, in order (the episode comes after them). The first leg
 * opens with moving or music: short, and easy to like. Later legs put it in the
 * middle, as a break between sitting games.
 */
export function legTopics(leg: number, c: Pick<LegContext, "age" | "lang" | "pack" | "lesson">): Topic[] {
  const first = leg === 1;
  const even = leg % 2 === 0;
  if (c.lesson) return first ? ["active", "think", "world"] : [even ? "school" : "think", "active", even ? "talk" : "world"];
  if (c.age <= 2) return first ? ["active", "think", "talk"] : ["think", "active", even ? "world" : "talk"];
  if (c.age === 3) return first ? ["active", "think", "talk", "world"] : ["think", "active", "talk", "world"];
  const more: Topic = c.pack && c.lang !== "en" ? "school" : "think";
  return first ? ["active", "think", "talk", "world", more] : ["think", "talk", "active", more, "world"];
}

/** Games that train a skill with at least three things still being learnt. */
export function weakGames(m: MasteryState): Set<string> {
  const weak = SKILL_RULES.filter((r) => Object.values(m.skills[r.id] ?? {}).filter((x) => !x.knownAt && x.w > 0).length >= 3);
  return new Set(weak.flatMap((r) => r.games));
}

const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));

/** Whether the child can be sent to a game: it suits the age, is open for the family and is in their language. */
function canPlay(id: string, c: Pick<LegContext, "age" | "lang" | "pack">): boolean {
  const g = getGame(id);
  // "Ready for school" is always read in Vietnamese: not for families who picked English.
  return !!g && isRecommended(g, c.age) && (c.pack || isGameFree(id)) && (c.lang !== "en" || g.domain !== "school");
}

/** How soon a game should come (lower is sooner). */
function weight(g: GameDefinition, j: Journey, c: LegContext, seen: number): number {
  const p = c.progress[g.id];
  // Plays the child added of their own accord: replays, and visits to the play corner.
  const extra = Math.max(0, (p?.plays ?? 0) - seen);
  return (
    seen +
    (ageFit(g, c.age) === 2 ? 0 : 1) +
    Math.min(4, 2 * (j.left[g.id] ?? 0)) -
    Math.min(1.5, extra / 2) -
    (seen > 0 && c.practice?.has(g.id) ? 1 : 0) +
    (isStaged(g) && (p?.stagesCleared ?? 0) >= stagePath(c.age).length ? 1.5 : 0) +
    // Not two legs in a row.
    (j.last?.stops.some((s) => s.id === g.id) ? 2 : 0)
  );
}

interface Candidate extends TripStop {
  w: number;
}

function candidates(topic: Topic, j: Journey, c: LegContext): Candidate[] {
  const games = TOPIC_DOMAINS[topic]
    .flatMap((d) => domainGames(corner, d, c.age, true))
    .filter((g) => !NOT_A_STOP.has(g.id) && canPlay(g.id, c))
    .map((g) => ({ id: g.id, href: `/games/${g.id}`, w: weight(g, j, c, j.seen[g.id] ?? 0) }));
  if (topic !== "world") return games.sort((a, b) => a.w - b.w);
  // One layer of each place: the words first, then finding them, then the role-play.
  const places = PLACES.flatMap((p) => {
    const layers = LAYERS.filter((l) => p[l] && canPlay(p[l]!, c) && !(l === "play" && c.age <= 2));
    if (p.soon || !layers.includes("learn")) return [];
    const met = (l: (typeof LAYERS)[number]) => j.seen[layerHref(p, l)!] ?? 0;
    const layer = layers.reduce((a, b) => (met(b) < met(a) ? b : a));
    const seen = layers.reduce((n, l) => n + met(l), 0);
    const g = getGame(p[layer]!)!;
    return [{ id: g.id, href: layerHref(p, layer)!, w: weight(g, j, c, seen) }];
  });
  // Turn about: a game about feelings, then a place.
  const byWeight = (a: Candidate, b: Candidate) => a.w - b.w;
  const [f, w] = [games.sort(byWeight), places.sort(byWeight)];
  return Array.from({ length: Math.max(f.length, w.length) }, (_, i) => [f[i], w[i]]).flat().filter((x): x is Candidate => !!x).sort(byWeight);
}

/** The stops of a leg (pure). */
export function buildLeg(leg: number, j: Journey, c: LegContext): TripStop[] {
  const used = new Set<string>();
  const take = (topic: Topic): TripStop | undefined => {
    const lively = leg === 1 && topic === "active";
    const x = candidates(topic, j, c).find((s) => !used.has(s.id) && (!lively || LIVELY.has(s.id)));
    if (!x) return undefined;
    used.add(x.id);
    return { id: x.id, href: x.href };
  };
  const topics = legTopics(leg, c);
  // First every stop gets its game, then a second one to choose from.
  const mains = topics.map((t) => take(t) ?? take("think") ?? take("active"));
  const stops = mains.flatMap((m, i): TripStop[] => {
    if (!m) return [];
    // An area with a single game for the age borrows from the places or from music.
    const alt = take(topics[i]) ?? take("world") ?? take("active");
    return [alt ? { ...m, alt } : m];
  });
  return [...stops, EPISODE_STOP];
}

// --- The play corner ---------------------------------------------------------

/** Open-ended games, never a stop: one more opens with every leg. */
const TREATS: string[] = ["drawing", "dress-up", "kitchen", "stories", "speak"];
/** Games that wait in the play corner from the first day: one of each area, and drawing. */
const START_AREAS: DomainId[] = ["thinking", "language", "movement", "feelings", "arts"];

/**
 * The games in the play corner, in the order of the areas: a handful to start with,
 * every game the child has met or played, and one open-ended game more per
 * leg. `fresh` are those the child has not opened yet.
 */
export function cornerGames(j: Journey, c: Pick<LegContext, "age" | "lang" | "pack" | "progress">): { games: GameDefinition[]; fresh: Set<string> } {
  const start = new Set(
    START_AREAS.flatMap((d) => domainGames(corner, d, c.age, true).filter((g) => !NOT_A_STOP.has(g.id) && canPlay(g.id, c)).slice(0, 1)).map((g) => g.id),
  );
  start.add("drawing");
  const treats = TREATS.filter((id) => canPlay(id, c)).slice(0, j.done + 1);
  const played = (id: string) => (c.progress[id]?.plays ?? 0) > 0;
  const games = DOMAINS.flatMap((d) => domainGames(corner, d.id, c.age))
    .filter((g) => start.has(g.id) || played(g.id) || ((j.seen[g.id] ?? 0) > 0 && canPlay(g.id, c)) || treats.includes(g.id))
    .filter((g) => !PATH_GAME_IDS.includes(g.id));
  const fresh = new Set(games.filter((g) => !start.has(g.id) && !played(g.id)).map((g) => g.id));
  // New games first, so they are on the first page.
  return { games: [...games.filter((g) => fresh.has(g.id)), ...games.filter((g) => !fresh.has(g.id))], fresh };
}

// --- Rules of going on (pure) -------------------------------------------------

/** Whether the stops still to come can all be played (a pack that ran out, a birthday, another language). */
export function restPlayable(t: Trip, c: Pick<LegContext, "age" | "lang" | "pack">): boolean {
  return t.stops.slice(t.at).every((s) => s.id === EPISODE_STOP.id || (canPlay(s.id, c) && (!s.alt || canPlay(s.alt.id, c))));
}

const add = (m: Record<string, number>, key: string, n: number) => ({ ...m, [key]: (m[key] ?? 0) + n });
/** Games count by id, the layers of a place by address. */
const seenKey = (s: { id: string; href: string }) => (placeOfGame(s.id) ? s.href : s.id);

/** Closes a finished leg: what was met, and the next leg may start. */
export function withLegDone(j: Journey, t: Trip, gift: string, c: Pick<LegContext, "age" | "lang" | "pack" | "progress">): Journey {
  const before = new Set(cornerGames(j, c).games.map((g) => g.id));
  let seen = j.seen;
  for (const s of t.stops) {
    if (s.id === EPISODE_STOP.id) continue;
    seen = add(seen, seenKey(s), 1);
    if (s.alt) seen = add(seen, seenKey(s.alt), 0.5);
  }
  const next: Journey = { ...j, done: j.done + 1, seen };
  const opened = cornerGames(next, c).games.find((g) => !before.has(g.id))?.id;
  return { ...next, last: { leg: t.leg ?? next.done, stops: t.stops, stars: t.stars, gift, ...(opened ? { opened } : {}) } };
}

// --- On the device --------------------------------------------------------------

const keyFor = (childId: string) => `journey:${childId}`;

export const getJourney = (childId: string) => readKey<Journey>(keyFor(childId), EMPTY_JOURNEY);

export function useJourney(childId: string): Journey {
  return useSyncExternalStore(
    (cb) => subscribeKey(keyFor(childId), cb),
    () => getJourney(childId),
    () => EMPTY_JOURNEY,
  );
}

/** The leg on the map, or null while there is none (first time, or the last one is closed). */
export const legOnMap = (t: Trip | null, j: Journey): Trip | null => (t && t.leg === j.done + 1 ? t : null);

/**
 * Brings the map up to date when it opens: makes the leg if there is none, moves on
 * from a stop whose stars were won before the child went home, and changes stops
 * that can no longer be played.
 */
export function openMap(childId: string, c: LegContext) {
  const j = getJourney(childId);
  const leg = j.done + 1;
  const t = legOnMap(getTrip(childId), j);
  if (!t) return void startTrip(childId, buildLeg(leg, j, c), new Date(), undefined, leg);
  if (t.at < t.stops.length && t.stars[t.at] > 0) advanceTrip(childId, t.at);
  const now = getTrip(childId)!;
  if (now.at < now.stops.length && !restPlayable(now, c)) {
    const past = now.stops.slice(0, now.at);
    const met = new Set(past.map((s) => s.id));
    const rest = buildLeg(leg, j, c).filter((s) => !met.has(s.id)).slice(-Math.max(1, now.stops.length - now.at));
    replaceRest(childId, [...past, ...rest]);
  }
}

/**
 * The child left stop `at` for the map. With its stars won it is simply done;
 * otherwise it is noted, so the game comes back later, and the next stop opens all the
 * same. `enough`: a game without an end that was played for a while was not left.
 */
export function leaveStop(childId: string, at: number, enough = false) {
  const t = getTrip(childId);
  if (!t || t.at !== at || at >= t.stops.length) return;
  if (!(t.stars[at] > 0) && !enough && t.stops[at].id !== EPISODE_STOP.id) {
    const j = getJourney(childId);
    writeKey(keyFor(childId), { ...j, left: add(j.left, t.stops[at].id, 1) });
  }
  advanceTrip(childId, at);
}

/** Opens the gift at the end of the leg, once; returns the finished leg (the last one again when nothing is waiting). */
export function finishLeg(childId: string, c: Pick<LegContext, "age" | "lang" | "pack" | "progress">): FinishedLeg | null {
  const j = getJourney(childId);
  const t = legOnMap(getTrip(childId), j);
  if (!t || t.at < t.stops.length) return j.last ?? null;
  const next = withLegDone(j, t, openLegGift(childId, j.done + 1), c);
  writeKey(keyFor(childId), next);
  return next.last!;
}

/** A parent asks for other games in this leg. */
export function shuffleLeg(childId: string, c: LegContext) {
  const j = getJourney(childId);
  const t = legOnMap(getTrip(childId), j);
  // The games on the map count as met once more, so others come first.
  let seen = j.seen;
  for (const s of t?.stops ?? []) if (s.id !== EPISODE_STOP.id) for (const x of [s, s.alt]) if (x) seen = add(seen, seenKey(x), 1);
  const next = { ...j, seen };
  writeKey(keyFor(childId), next);
  startTrip(childId, buildLeg(j.done + 1, next, c), new Date(), undefined, j.done + 1);
}

/** Back to the first leg. */
export function clearJourney(childId: string) {
  removeKey(keyFor(childId));
  clearTrip(childId, "trip");
}

// --- Between two screens (kept in memory only) ------------------------------------

let choosing = false;
/** The next stop has two games: the map opens its choice by itself. */
export const askChoice = () => {
  choosing = true;
};
/** Whether the choice was asked for; asks only once. */
export function takeChoice(): boolean {
  const was = choosing;
  choosing = false;
  return was;
}

let cameFrom = "/";
/** The screen a game was opened from: its 🏠 goes back there. */
export const setCameFrom = (href: "/" | "/play") => {
  cameFrom = href;
};
export const getCameFrom = () => cameFrom;
