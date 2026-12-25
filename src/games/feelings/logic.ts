import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { FEELINGS, SITUATIONS, situationById } from "./data";

export interface FeelingsConfig {
  rounds: number;
  options: number;
  feelings: string[];
  /** How many rounds are "how would you feel?" stories. */
  stories: number;
}

const ALL = FEELINGS.map((f) => f.id);

export function feelingsConfig(age: PlayLevel): FeelingsConfig {
  switch (age) {
    case 2:
      return { rounds: 5, options: 2, feelings: ["happy", "sad", "sleepy", "surprised"], stories: 2 };
    case 3:
      return { rounds: 6, options: 3, feelings: ALL, stories: 2 };
    case 4:
      return { rounds: 6, options: 3, feelings: ALL, stories: 2 };
    case 5:
      return { rounds: 8, options: 4, feelings: ALL, stories: 4 };
    default:
      return { rounds: 10, options: 5, feelings: ALL, stories: 6 };
  }
}

export interface FeelingsRound {
  /** The feeling to find. */
  answer: string;
  options: string[];
  /** Set for story rounds. */
  story?: string;
}

const storyKey = (id: string) => `story:${id}`;
/** What a round is remembered by: the story, or the face to find. */
export const feelingsKey = (r: FeelingsRound) => (r.story ? storyKey(r.story) : r.answer);

export function buildFeelingsRounds(cfg: FeelingsConfig, rng: Rng = Math.random, asked: Asked = []): FeelingsRound[] {
  // Only stories about a feeling this age is learning.
  const stories = deal(SITUATIONS.filter((s) => cfg.feelings.includes(s.feeling)), cfg.stories, (s) => storyKey(s.id), asked, rng);
  const asks = [
    ...deal(cfg.feelings, cfg.rounds - stories.length, (f) => f, asked, rng).map((answer) => ({ answer, story: undefined as string | undefined })),
    ...stories.map((s) => ({ answer: s.feeling, story: s.id })),
  ];
  // Faces first, stories mixed in after.
  const ordered = [...asks.slice(0, 2), ...shuffle(asks.slice(2), rng)];
  return ordered.map(({ answer, story }) => {
    const alsoFits = (story && situationById(story).alsoFits) || [];
    const others = sample(
      cfg.feelings.filter((f) => f !== answer && !alsoFits.includes(f)),
      cfg.options - 1,
      rng,
    );
    return { answer, story, options: shuffle([answer, ...others], rng) };
  });
}
