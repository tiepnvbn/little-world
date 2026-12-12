import type { ComponentType } from "react";

/** Age groups used across the app. 5 means "5 tuổi trở lên". */
export type AgeGroup = 2 | 3 | 4 | 5;
export const AGE_GROUPS: AgeGroup[] = [2, 3, 4, 5];

export type CategoryId =
  | "logic"
  | "math"
  | "language"
  | "creative"
  | "world"
  | "music"
  | "memory";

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
  minAge: AgeGroup;
  maxAge: AgeGroup;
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

/** API handed to each game by the GameContainer. */
export interface GameApi {
  correct(detail?: Record<string, unknown>): void;
  incorrect(detail?: Record<string, unknown>): void;
  levelComplete(level: number): void;
  complete(result: CompleteResult): void;
  /** Persist in-progress state so the child can resume later. */
  saveState(state: unknown): void;
  clearState(): void;
  speak(text: string): Promise<void>;
}

export interface GameProps {
  age: AgeGroup;
  paused: boolean;
  reducedMotion: boolean;
  /** Bumped when the child taps "Chơi lại"; games should reset on change. */
  playId: number;
  /** State saved by a previous session (only for the first play). */
  savedState: unknown;
  api: GameApi;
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
