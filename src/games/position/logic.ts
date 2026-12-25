import type { PlayLevel } from "@/game-engine/types";
import { deck, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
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

const spotKey = (friend: string, spot: string) => `${friend}/${spot}`;
/** What a round is remembered by: the friend in that place. */
export const positionKey = (r: PositionRound) => spotKey(r.friend, r.spot);

export function buildPositionRounds(cfg: PositionConfig, rng: Rng = Math.random, asked: Asked = []): PositionRound[] {
  const spots: Spot["id"][] = [];
  while (spots.length < cfg.rounds) spots.push(...shuffle(cfg.spots, rng));
  // Every friend can be in every place; one play shows each friend once.
  const places = cfg.spots.flatMap((spot) => FRIENDS.map((f) => ({ friend: f.thing.id, spot })));
  const cards = deck(places, cfg.rounds, (x) => spotKey(x.friend, x.spot), asked, rng);
  const met = new Set<string>();
  const friendIn = (spot: Spot["id"]) => {
    const { friend } = cards.draw((x) => x.spot === spot && !met.has(x.friend));
    met.add(friend);
    return friend;
  };
  // Avoid asking about the same place twice in a row.
  for (let i = 1; i < cfg.rounds; i++)
    if (spots[i] === spots[i - 1]) {
      const j = spots.findIndex((s, k) => k > i && s !== spots[i]);
      if (j > 0) [spots[i], spots[j]] = [spots[j], spots[i]];
    }
  return Array.from({ length: cfg.rounds }, (_, i) => ({
    friend: friendIn(spots[i]),
    spot: spots[i],
    options: shuffle(SPOTS.filter((s) => cfg.spots.includes(s.id)).map((s) => s.id), rng),
  }));
}
