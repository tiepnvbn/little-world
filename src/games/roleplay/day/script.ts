import type { PlayLevel } from "@/game-engine/types";
import type { SceneTopic, VocabWord } from "@/games/vocab/words";

/**
 * Role-play days in the 3D places ("A Day at Home", "A Day at School"): a
 * grown-up (mum, the teacher) talks the child through the day in English,
 * place by place. Each step asks for one thing ("Where is your toothbrush?")
 * and the child taps it in the scene. The day opens and closes with a short
 * reply the child picks ("Good morning, Mum!"). Pure data and rules, no React.
 */

export interface DayStep {
  id: string;
  /** Place id from the script's places (and its scene builders). */
  room: string;
  /** Word id of the thing to tap. */
  word: string;
  /** The grown-up's line, in English. */
  en: string;
  /** The same moment in Vietnamese (said in Vietnamese and bilingual modes). */
  vi: string;
  /** Short enough for 2–3 year olds. */
  easy: boolean;
}

export interface DayReply {
  id: string;
  /** What the child says, in English. */
  text: string;
  emoji: string;
}

export interface DayScript {
  id: string;
  /** Emoji of the grown-up who talks (also the "listen again" button). */
  guide: string;
  places: SceneTopic[];
  steps: DayStep[];
  /** The grown-up's opening and closing lines, in English. */
  hello: string;
  bye: string;
  replies: { hello: DayReply[]; bye: DayReply[] };
}

/** Little ones get the easy steps; from four years old, the whole day. */
export function stepsFor(script: DayScript, age: PlayLevel): DayStep[] {
  return age <= 3 ? script.steps.filter((s) => s.easy) : script.steps;
}

export function scriptWord(script: DayScript, id: string): VocabWord {
  return script.places.flatMap((p) => p.words).find((w) => w.id === id)!;
}

export function scriptReply(script: DayScript, id: string): DayReply | undefined {
  return [...script.replies.hello, ...script.replies.bye].find((r) => r.id === id);
}

/** Never fewer than one star. */
export function dayStars(mistakes: number): number {
  return mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1;
}
