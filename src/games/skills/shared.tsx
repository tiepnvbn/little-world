"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** The size of a box in pixels, kept up to date. */
export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...box };
}

/** What every round of these games is given. */
export interface RoundProps<R> {
  round: R;
  paused: boolean;
  still: boolean;
  onMiss: () => void;
  onDone: () => void;
}

/** What the "listen again" button calls in a game that has more to replay than its question. */
export interface AgainHandle {
  again(): void;
}
