"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { GameApi, GameLifecycleHandlers } from "./types";

type Bus = {
  subscribe(h: GameLifecycleHandlers): () => void;
};

export const LifecycleContext = createContext<Bus | null>(null);

/** Simple pub/sub used by GameContainer to broadcast lifecycle transitions. */
export function createLifecycleBus() {
  const handlers = new Set<GameLifecycleHandlers>();
  return {
    subscribe(h: GameLifecycleHandlers) {
      handlers.add(h);
      return () => handlers.delete(h);
    },
    emit(kind: keyof GameLifecycleHandlers) {
      handlers.forEach((h) => h[kind]?.());
    },
  };
}

/** Lets a game react to start/pause/resume/destroy of its session. */
export function useGameLifecycle(handlers: GameLifecycleHandlers) {
  const bus = useContext(LifecycleContext);
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    if (!bus) return;
    return bus.subscribe({
      onStart: () => ref.current.onStart?.(),
      onPause: () => ref.current.onPause?.(),
      onResume: () => ref.current.onResume?.(),
      onDestroy: () => ref.current.onDestroy?.(),
    });
  }, [bus]);
}

/** Marks (this mode of) a game as free play: see `GameApi.setFreePlay`. */
export function useFreePlay({ setFreePlay }: Pick<GameApi, "setFreePlay">, on = true) {
  useEffect(() => {
    if (!on) return;
    setFreePlay(true);
    return () => setFreePlay(false);
  }, [setFreePlay, on]);
}

/** Breath after the last word before the next question starts. */
export const AFTER_SPEECH_GAP = 500;

/**
 * setTimeout that respects pause: pending callbacks are frozen while paused
 * and continue with their remaining time on resume. Cleared on unmount.
 */
export function usePausableTimers(paused: boolean) {
  const timers = useRef(new Map<number, { fn: () => void; due: number; remaining: number; handle?: ReturnType<typeof setTimeout> }>());
  const nextId = useRef(1);
  const pausedRef = useRef(paused);
  const generation = useRef(0);
  const alive = useRef(true);

  useEffect(() => {
    pausedRef.current = paused;
    const map = timers.current;
    if (paused) {
      const now = Date.now();
      map.forEach((t) => {
        if (t.handle) clearTimeout(t.handle);
        t.handle = undefined;
        t.remaining = Math.max(0, t.due - now);
      });
    } else {
      map.forEach((t, id) => {
        if (t.handle) return;
        t.due = Date.now() + t.remaining;
        t.handle = setTimeout(() => {
          map.delete(id);
          t.fn();
        }, t.remaining);
      });
    }
  }, [paused]);

  useEffect(() => {
    const map = timers.current;
    alive.current = true;
    return () => {
      alive.current = false;
      map.forEach((t) => t.handle && clearTimeout(t.handle));
      map.clear();
    };
  }, []);

  const [api] = useState(() => {
    const schedule = (fn: () => void, ms: number) => {
      const id = nextId.current++;
      const t = { fn, due: Date.now() + ms, remaining: ms, handle: undefined as ReturnType<typeof setTimeout> | undefined };
      timers.current.set(id, t);
      if (!pausedRef.current) {
        t.handle = setTimeout(() => {
          timers.current.delete(id);
          fn();
        }, ms);
      }
      return id;
    };
    return {
      schedule,
      /**
       * Runs `fn` once `speech` has finished and at least `minMs` have passed,
       * with a short breath after the last word. Use it to go on after praise or
       * an explanation, so the next question never cuts the sentence off
       * ("...đi đôi với con cá" used to lose "cá" on a slow phone). `maxMs` is a
       * safety net if a clip never ends.
       */
      afterSpeech(speech: Promise<unknown>, fn: () => void, minMs = 0, { gap = AFTER_SPEECH_GAP, maxMs = 15000 } = {}) {
        const gen = generation.current;
        const start = Date.now();
        let fired = false;
        const go = () => {
          if (fired || gen !== generation.current || !alive.current) return;
          fired = true;
          schedule(fn, Math.max(gap, minMs - (Date.now() - start)));
        };
        void Promise.race([speech.catch(() => {}), new Promise((r) => setTimeout(r, maxMs))]).then(go);
      },
      clearAll() {
        generation.current++;
        timers.current.forEach((t) => t.handle && clearTimeout(t.handle));
        timers.current.clear();
      },
    };
  });
  return api;
}
