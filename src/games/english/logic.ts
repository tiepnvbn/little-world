import type { PlayLevel } from "@/game-engine/types";
import { pick, sample, shuffle, type Rng } from "@/game-engine/random";
import { TOPICS } from "./vocab";
import { BLEND_WORDS } from "./blend";

export interface QuizConfig {
  options: number;
  rounds: number;
  /** Topics the words come from. */
  topics: string[];
}

export function quizConfig(age: PlayLevel): QuizConfig {
  const topics = TOPICS.filter((t) => t.minAge <= age).map((t) => t.id);
  switch (age) {
    case 2:
      return { options: 2, rounds: 5, topics };
    case 3:
      return { options: 3, rounds: 6, topics };
    case 4:
      return { options: 4, rounds: 8, topics };
    default:
      return { options: 6, rounds: 10, topics };
  }
}

export interface QuizRound {
  topic: string;
  answer: string;
  options: string[];
}

/** Each round asks for one word; the other pictures come from the same topic so they look alike. */
export function buildQuizRounds(cfg: QuizConfig, rng: Rng = Math.random): QuizRound[] {
  const rounds: QuizRound[] = [];
  const used = new Set<string>();
  for (let i = 0; i < cfg.rounds; i++) {
    const topicId = pick(cfg.topics, rng);
    const topic = TOPICS.find((t) => t.id === topicId)!;
    const fresh = topic.words.filter((w) => !used.has(`${topic.id}/${w.id}`));
    const answer = pick(fresh.length ? fresh : topic.words, rng);
    used.add(`${topic.id}/${answer.id}`);
    const others = sample(
      topic.words.filter((w) => w.id !== answer.id),
      Math.min(cfg.options, topic.words.length) - 1,
      rng,
    );
    rounds.push({ topic: topic.id, answer: answer.id, options: shuffle([answer, ...others], rng).map((w) => w.id) });
  }
  return rounds;
}

export interface BlendConfig {
  options: number;
  rounds: number;
}

export function blendConfig(age: PlayLevel): BlendConfig {
  if (age <= 3) return { options: 2, rounds: 5 };
  if (age === 4) return { options: 3, rounds: 6 };
  return { options: 4, rounds: 8 };
}

export interface BlendRound {
  answer: string;
  options: string[];
}

export function buildBlendRounds(cfg: BlendConfig, rng: Rng = Math.random): BlendRound[] {
  const order = shuffle(BLEND_WORDS, rng);
  return Array.from({ length: cfg.rounds }, (_, i) => {
    const answer = order[i % order.length];
    const others = sample(
      BLEND_WORDS.filter((b) => b.word !== answer.word),
      cfg.options - 1,
      rng,
    );
    return { answer: answer.word, options: shuffle([answer, ...others], rng).map((b) => b.word) };
  });
}

export function lessonStars(mistakes: number, rounds: number) {
  if (mistakes <= rounds * 0.2) return 3;
  if (mistakes <= rounds * 0.6) return 2;
  return 1;
}
