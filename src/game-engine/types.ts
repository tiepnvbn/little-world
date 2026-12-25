import type { ComponentType } from "react";
import type { SpeechPart } from "./audio";
import type { Asked } from "./deck";

/** Age groups used across the app. 5 means "5 tuổi trở lên". */
export type AgeGroup = 2 | 3 | 4 | 5;
export const AGE_GROUPS: AgeGroup[] = [2, 3, 4, 5];
/** The level a game plays at: an age, or 6 for "5+ nâng cao", the last stage for 5-year-olds. */
export type PlayLevel = AgeGroup | 6;

export type CategoryId =
  | "logic"
  | "math"
  | "language"
  | "creative"
  | "world"
  | "music"
  | "memory";

/**
 * The five development areas of the Vietnamese preschool curriculum
 * (nhận thức, ngôn ngữ, thể chất, tình cảm – xã hội, thẩm mỹ). Every game in
 * the free skills corner belongs to one, so parents can see the app covers
 * them all.
 */
export type DomainId = "school" | "thinking" | "language" | "movement" | "feelings" | "arts";

/**
 * Static metadata for a game. Kept separate from the runtime component so the
 * home screen can list games without loading their code.
 */
export interface GameDefinition {
  id: string;
  /** Vietnamese title shown and read aloud to the child. */
  title: string;
  /** English title, shown and read in English mode. */
  en: { title: string };
  /** "lesson" cards are listed under "Học tiếng Anh" on the home screen. */
  kind?: "game" | "lesson";
  /** Emoji used as placeholder artwork on the home card. */
  icon: string;
  /** Pastel background + accent colours for the card. */
  theme: { bg: string; accent: string };
  /** Ages that can play it; outside this the game sinks to the end of the list (or is hidden). */
  minAge: AgeGroup;
  maxAge: AgeGroup;
  /** The ages it suits best: these games come first and get the ⭐ badge. */
  bestAge?: [AgeGroup, AgeGroup];
  /** Development area; set for every game outside "Thế giới của bé". */
  domain?: DomainId;
  categories: CategoryId[];
}

export type GameEventType =
  | "game_started"
  | "game_paused"
  | "game_resumed"
  | "game_completed"
  | "level_completed"
  | "answer_correct"
  | "answer_incorrect"
  | "game_exited";

export interface CompleteResult {
  /** 1–3. Always at least 1: we never punish a small child. */
  stars: number;
}

/** A step of a lesson on the twelve-week path (src/games/path). */
export interface LessonStep {
  lesson: number;
  step: number;
}

/** API handed to each game by the GameContainer. */
export interface GameApi {
  correct(detail?: Record<string, unknown>): void;
  /**
   * `explore`: a miss that is part of playing (two different memory cards), not a wild guess,
   * so a few in a row do not make the board wait.
   */
  incorrect(detail?: Record<string, unknown>, opts?: { explore?: boolean }): void;
  levelComplete(level: number): void;
  complete(result: CompleteResult): void;
  /**
   * Free play: a place to look round, listen or make something, with nothing to test.
   * While it is on, nothing ends or opens the next game by itself; the child leaves
   * with ⏮ ⏭ when they have had enough. Use `useFreePlay` (lifecycle.ts).
   */
  setFreePlay(on: boolean): void;
  /**
   * Something worth cheering in free play (every word heard, a song played): counts as a
   * finished play, but the child stays where they are. Returns what to say about a
   * new thing to wear, if it earned one.
   */
  cheer(): SpeechPart[];
  /** Persist in-progress state so the child can resume later. */
  saveState(state: unknown): void;
  clearState(): void;
  speak(text: string): Promise<void>;
  /** Keys of the questions this child was asked in this game before, the latest last (deck.ts). */
  asked(): Asked;
  /** Remembers a question once the child has seen it, so a replay brings others first. */
  markAsked(keys: Asked): void;
}

export interface GameProps {
  /** Level to play at (see stages.ts): usually the child's age. */
  age: PlayLevel;
  paused: boolean;
  reducedMotion: boolean;
  /** Bumped when the child taps "Chơi lại"; games should reset on change. */
  playId: number;
  /** State saved by a previous session (only for the first play). */
  savedState: unknown;
  api: GameApi;
  /**
   * The game after this one. Lessons that end inside themselves (a "find it"
   * round in a place) show it next to their stars, so the child is never stuck.
   */
  next?: { icon: string; title: string; go(): void };
  /** The game's registry id, for screens shared by several games. */
  gameId?: string;
  /** The lesson (1–72) of the twelve-week path this is a step of. */
  lesson?: number;
}

export type GameComponent = ComponentType<GameProps>;

/**
 * Runtime lifecycle contract (from the spec's `KidsGame` interface). The
 * GameContainer owns a session implementing start/pause/resume/destroy; games
 * subscribe to those transitions with `useGameLifecycle`.
 */
export interface GameLifecycleHandlers {
  onStart?(): void;
  onPause?(): void;
  onResume?(): void;
  onDestroy?(): void;
}
