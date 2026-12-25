import type { PlayLevel } from "@/game-engine/types";
import { deck, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { COLORS, OBJECTS } from "./data";

export interface ColorConfig {
  baskets: number;
  rounds: number;
  /** Use real objects instead of plain balloons. */
  objects: boolean;
}

export function colorConfig(age: PlayLevel): ColorConfig {
  switch (age) {
    case 2:
      return { baskets: 2, rounds: 6, objects: false };
    case 3:
      return { baskets: 3, rounds: 6, objects: false };
    case 4:
      return { baskets: 4, rounds: 8, objects: true };
    case 5:
      return { baskets: 5, rounds: 8, objects: true };
    default:
      return { baskets: 6, rounds: 10, objects: true };
  }
}

export interface ColorRound {
  color: string;
  /** The object to sort (drawn by ObjectArt), or null for a plain balloon. */
  object: { id: string; name: string } | null;
  baskets: string[];
}

/** What a round is remembered by: the thing to sort, or the balloon's colour. */
export const colorKey = (r: Pick<ColorRound, "color" | "object">) => (r.object ? r.object.id : `balloon:${r.color}`);

export function buildColorRounds(cfg: ColorConfig, rng: Rng = Math.random, asked: Asked = []): ColorRound[] {
  const rounds: ColorRound[] = [];
  const things: { color: string; object: ColorRound["object"] }[] = cfg.objects
    ? OBJECTS.map((o) => ({ color: o.color, object: { id: o.id, name: o.name } }))
    : COLORS.map((c) => ({ color: c.id, object: null }));
  const cards = deck(things, cfg.rounds, colorKey, asked, rng);
  for (let i = 0; i < cfg.rounds; i++) {
    // Never the same colour twice running.
    const { color, object } = cards.draw((x) => x.color !== rounds.at(-1)?.color);
    const others = sample(
      COLORS.filter((c) => c.id !== color).map((c) => c.id),
      cfg.baskets - 1,
      rng,
    );
    rounds.push({ color, object, baskets: shuffle([color, ...others], rng) });
  }
  return rounds;
}

export const colorById = (id: string) => COLORS.find((c) => c.id === id)!;

export function colorStars(mistakes: number, rounds: number) {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
