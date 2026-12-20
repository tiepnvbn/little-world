"use client";

import { useEffect, useRef, useState } from "react";
import { whenSpeechDone } from "@/game-engine/audio";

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
    // `go` runs from the timer, never from the effect itself, and the countdown
    // is off afterwards. Pages stay alive in the background (cacheComponents):
    // when the child comes back to one, its effects run again, and a countdown
    // left at 0 used to open the game again at once, so 🏠 seemed to do nothing.
    let live = true;
    const id = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      // Let the sentence being said end first ("...Tiếp theo là trò Ghép đôi"),
      // so the next game never starts on top of it.
      void whenSpeechDone().then(() => {
        if (!live) return;
        setLeft(null);
        goRef.current();
      });
    }, 1000);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [left]);
  return [left, () => setLeft(null)] as const;
}

/** The countdown filling a button from the left. */
export const CountdownFill = ({ left, from }: { left: number | null; from: number }) =>
  left == null || !from ? null : (
    <span className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${((from - left) / from) * 100}%`, transition: "width 1s linear" }} aria-hidden />
  );
