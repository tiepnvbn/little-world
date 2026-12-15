import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { FRIENDS, SPOTS, type Spot } from "./data";

export interface PositionConfig {
  rounds: number;
  /** Which places the child is asked about: on/under first, then in, then next to. */
  spots: Spot["id"][];
}

export function positionConfig(age: PlayLevel): PositionConfig {
  if (age <= 2) return { rounds: 4, spots: ["on", "under"] };
  if (age === 3) return { rounds: 5, spots: ["on", "under", "in"] };
  return { rounds: age === 4 ? 6 : age === 5 ? 7 : 8, spots: ["on", "under", "in", "next"] };
}

export interface PositionRound {
  friend: string;
  /** The place to find. */
  spot: Spot["id"];
  /** The pictures shown, one per place, in shuffled order. */
  options: Spot["id"][];
}

export function buildPositionRounds(cfg: PositionConfig, rng: Rng = Math.random): PositionRound[] {
  const spots: Spot["id"][] = [];
  while (spots.length < cfg.rounds) spots.push(...shuffle(cfg.spots, rng));
  const friends: string[] = [];
  while (friends.length < cfg.rounds) friends.push(...sample(FRIENDS, FRIENDS.length, rng).map((f) => f.thing.id));
  // Avoid asking about the same place twice in a row.
  for (let i = 1; i < cfg.rounds; i++)
    if (spots[i] === spots[i - 1]) {
      const j = spots.findIndex((s, k) => k > i && s !== spots[i]);
      if (j > 0) [spots[i], spots[j]] = [spots[j], spots[i]];
    }
  return Array.from({ length: cfg.rounds }, (_, i) => ({
    friend: friends[i],
    spot: spots[i],
    options: shuffle(SPOTS.filter((s) => cfg.spots.includes(s.id)).map((s) => s.id), rng),
  }));
}
