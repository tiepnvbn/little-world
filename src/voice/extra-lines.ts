import type { Line } from "./lines";
import { habitLines } from "@/games/habits/data";
import { grade1Lines } from "@/games/grade1/data";

/** Every two-language line of content modules, for the voice scripts and tests. */
export function extraLines(): Line[] {
  return [...habitLines()];
}

/** Lines said only in Vietnamese, whatever the language mode (first-grade Vietnamese). */
export function extraViLines(): string[] {
  return [...grade1Lines()];
}
