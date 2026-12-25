import type { PlayLevel } from "@/game-engine/types";
import { deal, deck, type Asked, type Deck } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { TOPICS, type Word } from "./vocab";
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

const topicKey = (id: string) => `topic:${id}`;
/** What a round is remembered by: the topic, then the word. */
export const quizKeys = (r: QuizRound) => [topicKey(r.topic), `${r.topic}/${r.answer}`];

/** Each round asks for one word; the other pictures come from the same topic so they look alike. */
export function buildQuizRounds(cfg: QuizConfig, rng: Rng = Math.random, asked: Asked = []): QuizRound[] {
  const words = new Map<string, Deck<Word>>();
  return deal(cfg.topics, cfg.rounds, topicKey, asked, rng).map((topicId) => {
    const topic = TOPICS.find((t) => t.id === topicId)!;
    if (!words.has(topicId)) words.set(topicId, deck(topic.words, 2, (w) => `${topicId}/${w.id}`, asked, rng));
    const answer = words.get(topicId)!.draw();
    const others = sample(
      topic.words.filter((w) => w.id !== answer.id),
      Math.min(cfg.options, topic.words.length) - 1,
      rng,
    );
    return { topic: topic.id, answer: answer.id, options: shuffle([answer, ...others], rng).map((w) => w.id) };
  });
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

export function buildBlendRounds(cfg: BlendConfig, rng: Rng = Math.random, asked: Asked = []): BlendRound[] {
  return deal(BLEND_WORDS, cfg.rounds, (b) => b.word, asked, rng).map((answer) => {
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
