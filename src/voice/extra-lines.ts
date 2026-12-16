import type { Line } from "./lines";
import { habitLines } from "@/games/habits/data";
import { grade1Lines } from "@/games/grade1/data";
import { storyLines } from "@/games/stories/data";
import { exploreLines } from "@/games/explore/data";
import { kitchenLines } from "@/games/kitchen/data";
import { rewardLines } from "@/games/dressup/rewards";

/** Every two-language line of content modules, for the voice scripts and tests. */
export function extraLines(): Line[] {
  return [...habitLines(), ...storyLines(), ...exploreLines(), ...kitchenLines(), ...rewardLines()];
}

/** Lines said only in Vietnamese, whatever the language mode (first-grade Vietnamese). */
export function extraViLines(): string[] {
  return [...grade1Lines()];
}
