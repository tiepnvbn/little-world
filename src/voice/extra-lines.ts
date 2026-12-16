import type { Line } from "./lines";
import { habitLines } from "@/games/habits/data";

/** Every two-language line of content modules, for the voice scripts and tests. */
export function extraLines(): Line[] {
  return [...habitLines()];
}
