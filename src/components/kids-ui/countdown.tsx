"use client";

import { useEffect, useRef, useState } from "react";

/** Seconds before the next round, the next game, or the game picked on opening the app starts by itself. */
export const AUTO_SECONDS = { round: 4, game: 5, open: 5 };

/** Counts down from `seconds` (off when null), then calls `go`. Returns the seconds left, or null when off. */
export function useCountdown(seconds: number | null, go: () => void) {
  const [left, setLeft] = useState(seconds);
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    if (left == null) return;
    if (left <= 0) {
      goRef.current();
      return;
    }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return [left, () => setLeft(null)] as const;
}

/** The countdown filling a button from the left. */
export const CountdownFill = ({ left, from }: { left: number | null; from: number }) =>
  left == null || !from ? null : (
    <span className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${((from - left) / from) * 100}%`, transition: "width 1s linear" }} aria-hidden />
  );
