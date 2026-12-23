"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { getSettings } from "@/game-engine/settings";
import { FILMS } from "./films";
import { H, W } from "./kit";

/** Drawing 30 pictures a second is smooth enough and leaves cheap tablets room. */
const FRAME_MS = 1000 / 30;

const Picture = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
    {children}
  </svg>
);

/** The story's picture on the shelf. */
export function StoryPoster({ id }: { id: string }) {
  const { shots, poster } = FILMS[id];
  return <Picture>{shots[poster[0]].draw(poster[1])}</Picture>;
}

/**
 * Plays the shot of one page. Give it a `key` per page so each shot starts from
 * its beginning. `clock` tells the reader how far the shot is, in seconds.
 */
export function StoryStage({ id, page, paused = false, still = false, clock }: { id: string; page: number; paused?: boolean; still?: boolean; clock?: RefObject<number> }) {
  const shot = FILMS[id].shots[page];
  const at = useRef(0);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (paused || still) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 4) return;
      // After a hidden tab or a hiccup, go on from the same moment.
      at.current += Math.min(now - last, 100) / 1000;
      last = now;
      if (clock) clock.current = at.current;
      setT(at.current);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [paused, still, clock]);

  return <Picture>{shot.draw(still ? (shot.still ?? shot.min) : t)}</Picture>;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Resolves once a page has had its time: the voice is done, the shot has told its part, and there was time to read. */
export async function pageSeen({ id, page, text, spoken, clock, still, alive }: { id: string; page: number; text: string; spoken: Promise<void>; clock: RefObject<number>; still: boolean; alive: () => boolean }) {
  const start = Date.now();
  const { min } = FILMS[id].shots[page];
  await spoken;
  const least = getSettings().voice ? 2500 : 1500 + text.length * 70;
  while (alive() && ((!still && clock.current < min) || Date.now() - start < least)) await wait(100);
  await wait(700);
}
