import type { Line } from "./lines";
import { habitLines } from "@/games/habits/data";
import { grade1Lines } from "@/games/grade1/data";
import { moreGrade1Lines } from "@/games/grade1/more";
import { pathLines } from "@/games/path/text";
import { storyLines } from "@/games/stories/data";
import { episodeLines } from "@/games/episodes/data";
import { speakLines } from "@/games/speak/data";
import { exploreLines } from "@/games/explore/data";
import { kitchenLines } from "@/games/kitchen/data";
import { rewardLines } from "@/games/dressup/rewards";
import { comebackLines } from "@/services/comeback/lines";
import { togetherLines } from "@/games/together/data";
import { toddlerLines } from "@/games/toddler/data";
import { rhymeWords, skillLines } from "@/games/skills/data";

/** Every two-language line of content modules, for the voice scripts and tests. */
export function extraLines(): Line[] {
  return [...habitLines(), ...storyLines(), ...episodeLines(), ...speakLines(), ...exploreLines(), ...kitchenLines(), ...rewardLines(), ...comebackLines(), ...togetherLines(), ...toddlerLines(), ...skillLines()];
}

/** Lines said only in Vietnamese, whatever the language mode (first-grade Vietnamese). */
export function extraViLines(): string[] {
  return [...grade1Lines(), ...moreGrade1Lines(), ...pathLines(), ...rhymeWords("vi")];
}

/** Lines said only in English: the words of the rhyme game, which has its own list in each language. */
export function extraEnLines(): string[] {
  return rhymeWords("en");
}
