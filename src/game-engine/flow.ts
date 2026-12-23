import { DOMAINS, GAMES, domainGames } from "./registry";
import { PLACES, WORLD_GAME_IDS, isGameFree, layerHref, LAYERS } from "./world";
import type { AgeGroup } from "./types";

/**
 * Going from one game to the next without the home screen: after a game the
 * child can go straight to the next (or back to the one before), in the
 * same order as on the home screen. Skill games follow the home-screen rows;
 * lessons on the map follow their place (learn, find, play), then the next place.
 */
export interface Step {
  id: string;
  href: string;
}

/** Skill games in home-screen order for this age ("Ready for school" first at five, last before). */
export function cornerOrder(age: AgeGroup, hideOutOfAge: boolean): string[] {
  const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));
  const domains = age >= 5 ? DOMAINS : [...DOMAINS.filter((d) => d.id !== "school"), ...DOMAINS.filter((d) => d.id === "school")];
  return domains.flatMap((d) => domainGames(corner, d.id, age, hideOutOfAge).map((g) => g.id));
}

/**
 * The order "next game" walks through: the home-screen rows taken in turn (first game of each
 * area, then the second of each...), so finishing a game offers one from another area instead of
 * the game beside it, and a child going on and on meets every kind of play.
 */
export function flowOrder(age: AgeGroup, hideOutOfAge: boolean): string[] {
  const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));
  const domains = age >= 5 ? DOMAINS : [...DOMAINS.filter((d) => d.id !== "school"), ...DOMAINS.filter((d) => d.id === "school")];
  const rows = domains.map((d) => domainGames(corner, d.id, age, hideOutOfAge).map((g) => g.id)).filter((r) => r.length);
  const out: string[] = [];
  for (let i = 0; rows.some((r) => i < r.length); i++) for (const r of rows) if (i < r.length) out.push(r[i]);
  return out;
}

/** Map lessons in order, place by place. */
export function worldOrder(unlocked: boolean): Step[] {
  return PLACES.filter((p) => !p.soon && (p.free || unlocked)).flatMap((p) =>
    LAYERS.map((l) => (p[l] ? { id: p[l]!, href: layerHref(p, l)! } : null)).filter((s): s is Step => !!s),
  );
}

/** The game before (-1) or after (+1) the current one, skipping games the child cannot open or, with `only`, has not met yet (pure). */
export function neighbour(
  current: string,
  find: boolean,
  dir: 1 | -1,
  opts: { age: AgeGroup; hideOutOfAge: boolean; unlocked: boolean; only?: ReadonlySet<string> },
): Step | null {
  const steps: Step[] = WORLD_GAME_IDS.has(current)
    ? worldOrder(opts.unlocked)
    : flowOrder(opts.age, opts.hideOutOfAge)
        .filter((id) => (opts.unlocked || isGameFree(id)) && (!opts.only || opts.only.has(id)))
        .map((id) => ({ id, href: `/games/${id}` }));
  if (steps.length < 2) return null;
  let i = steps.findIndex((s) => s.id === current && s.href.includes("mode=find") === find);
  if (i < 0) i = steps.findIndex((s) => s.id === current);
  if (i < 0) return steps[0];
  return steps[(i + dir + steps.length) % steps.length];
}
