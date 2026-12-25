import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { DEEDS } from "./data";

export const safetyRounds = (age: PlayLevel) => (age <= 3 ? 6 : age === 4 ? 7 : age === 5 ? 8 : 10);

/** About half good deeds and half things not to do, mixed. */
export function buildSafetyRounds(rounds: number, rng: Rng = Math.random, asked: Asked = []): string[] {
  const good = Math.floor(rounds / 2);
  const ok = deal(DEEDS.filter((x) => x.good), good, (x) => x.id, asked, rng);
  const not = deal(DEEDS.filter((x) => !x.good), rounds - good, (x) => x.id, asked, rng);
  return shuffle([...ok, ...not], rng).map((x) => x.id);
}
