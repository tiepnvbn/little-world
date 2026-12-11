"use client";

import { useCallback, useEffect, useState } from "react";
import type { GameApi } from "./types";

interface Saved<R> {
  v: 1;
  rounds: R[];
  index: number;
  mistakes: number;
}

function isSaved<R>(x: unknown): x is Saved<R> {
  return !!x && typeof x === "object" && (x as Saved<R>).v === 1 && Array.isArray((x as Saved<R>).rounds);
}

/**
 * Shared flow for round-based games: builds the rounds once, resumes from a
 * saved state, saves after each round and completes the game at the end.
 */
export function useRoundGame<R>({
  build,
  savedState,
  api,
  starsFor,
}: {
  build: () => R[];
  savedState: unknown;
  api: GameApi;
  starsFor: (mistakes: number, rounds: number) => number;
}) {
  const [state, setState] = useState<Saved<R>>(() => {
    if (isSaved<R>(savedState) && savedState.index < savedState.rounds.length) return savedState;
    return { v: 1, rounds: build(), index: 0, mistakes: 0 };
  });

  useEffect(() => {
    if (state.index < state.rounds.length) api.saveState(state);
  }, [state, api]);

  const next = useCallback(() => {
    setState((s) => {
      const index = s.index + 1;
      api.levelComplete(index);
      if (index >= s.rounds.length) {
        // Defer so we don't update the container while rendering.
        queueMicrotask(() => api.complete({ stars: starsFor(s.mistakes, s.rounds.length) }));
      }
      return { ...s, index };
    });
  }, [api, starsFor]);

  const addMistake = useCallback(() => setState((s) => ({ ...s, mistakes: s.mistakes + 1 })), []);

  return {
    round: state.rounds[Math.min(state.index, state.rounds.length - 1)],
    index: state.index,
    total: state.rounds.length,
    done: state.index >= state.rounds.length,
    next,
    addMistake,
  };
}
