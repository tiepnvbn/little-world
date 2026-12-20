"use client";

import { useEffect, useRef, useState } from "react";
import { whenSpeechDone } from "@/game-engine/audio";

/** Seconds before the next round, the next game, or the game picked on opening the app starts by itself. */
export const AUTO_SECONDS = { round: 4, game: 5, open: 5 };

/** How long the child must have stopped scrolling or touching before a held countdown ticks on. */
export const QUIET_MS = 1000;

/** Whether the child is busy on the page: a finger (or mouse button) is down, or they scrolled or touched just now. */
export function isBusy(now: number, lastActivity: number, pressed: boolean, quietMs = QUIET_MS) {
  return pressed || now - lastActivity < quietMs;
}

/**
 * Counts down from `seconds` (off when null), then calls `go`. Returns the seconds left, or null when off.
 * With `holdWhileBusy`, scrolling or touching the page starts the count again from the top, and it
 * only runs on once the child has stopped: a child swiping through the home screen is never
 * carried into a game in the middle of a swipe.
 */
export function useCountdown(seconds: number | null, go: () => void, { holdWhileBusy = false } = {}) {
  const [left, setLeft] = useState(seconds);
  // Bumped when a busy child holds the count at the top, so the timer is set again.
  const [held, setHeld] = useState(0);
  const goRef = useRef(go);
  const lastActivity = useRef(0);
  const pressed = useRef(false);
  const running = left != null;
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    if (!holdWhileBusy || !running || seconds == null) return;
    const mark = () => {
      lastActivity.current = Date.now();
      // Show at once that the count started again; same value means no new render.
      setLeft((l) => (l == null ? l : seconds));
    };
    const down = () => {
      pressed.current = true;
      mark();
    };
    const up = () => {
      pressed.current = false;
      mark();
    };
    const move = () => pressed.current && mark();
    // Touch end also comes after a scroll took the finger over (when pointerup does not), so it frees the hold.
    const on: [string, () => void][] = [
      ["pointerdown", down],
      ["touchstart", down],
      ["pointerup", up],
      ["touchend", up],
      ["touchcancel", up],
      ["pointermove", move],
      ["touchmove", mark],
      ["scroll", mark],
      ["wheel", mark],
      ["keydown", mark],
    ];
    const opts = { capture: true, passive: true } as const;
    for (const [e, f] of on) window.addEventListener(e, f, opts);
    const release = () => {
      pressed.current = false;
    };
    window.addEventListener("blur", release);
    return () => {
      for (const [e, f] of on) window.removeEventListener(e, f, opts);
      window.removeEventListener("blur", release);
      pressed.current = false;
    };
  }, [holdWhileBusy, running, seconds]);
  useEffect(() => {
    if (left == null) return;
    // `go` runs from the timer, never from the effect itself, and the countdown
    // is off afterwards. Pages stay alive in the background (cacheComponents):
    // when the child comes back to one, its effects run again, and a countdown
    // left at 0 used to open the game again at once, so 🏠 seemed to do nothing.
    let live = true;
    const id = setTimeout(() => {
      if (holdWhileBusy && seconds != null && isBusy(Date.now(), lastActivity.current, pressed.current)) {
        setLeft(seconds);
        setHeld((h) => h + 1);
        return;
      }
      if (left > 1) return setLeft(left - 1);
      // Let the sentence being said end first ("...Tiếp theo là trò Ghép đôi"),
      // so the next game never starts on top of it.
      void whenSpeechDone().then(() => {
        if (!live) return;
        // The child began to scroll or touch while the sentence was ending: wait for them again.
        if (holdWhileBusy && seconds != null && isBusy(Date.now(), lastActivity.current, pressed.current)) {
          setLeft(seconds);
          setHeld((h) => h + 1);
          return;
        }
        setLeft(null);
        goRef.current();
      });
    }, 1000);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [left, held, holdWhileBusy, seconds]);
  return [left, () => setLeft(null)] as const;
}

/** The countdown filling a button from the left. */
export const CountdownFill = ({ left, from }: { left: number | null; from: number }) =>
  left == null || !from ? null : (
    <span className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${((from - left) / from) * 100}%`, transition: "width 1s linear" }} aria-hidden />
  );
