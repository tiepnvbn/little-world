"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { GameLifecycleHandlers } from "./types";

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

/**
 * setTimeout that respects pause: pending callbacks are frozen while paused
 * and continue with their remaining time on resume. Cleared on unmount.
 */
export function usePausableTimers(paused: boolean) {
  const timers = useRef(
    new Map<number, { fn: () => void; due: number; remaining: number; handle?: ReturnType<typeof setTimeout> }>(),
  );
  const nextId = useRef(1);
  const pausedRef = useRef(paused);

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
    return () => {
      map.forEach((t) => t.handle && clearTimeout(t.handle));
      map.clear();
    };
  }, []);

  const [api] = useState(() => ({
    schedule(fn: () => void, ms: number) {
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
    },
    clearAll() {
      timers.current.forEach((t) => t.handle && clearTimeout(t.handle));
      timers.current.clear();
    },
  }));
  return api;
}
