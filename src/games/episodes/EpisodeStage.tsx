"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { H, W, ease, lookAt, mix, swing } from "@/games/stories/film/kit";
import { OOPS_SECONDS, REST, type Play, type Pt, type Scene } from "./film/play";

/** Drawing 30 pictures a second is smooth enough and leaves cheap tablets room. */
const FRAME_MS = 1000 / 30;
/** Seconds without a touch before a hand shows where to tap. */
const HINT_AFTER = 6;

/** What the child has done in the scene so far; times are the scene's own seconds. */
export interface Log {
  done: { i: number; at: number; where?: Pt }[];
  pick: { i: number; at: number } | null;
  wrong: { i: number; at: number } | null;
  over: number | null;
  clean: number[];
}
export const NOTHING: Log = { done: [], pick: null, wrong: null, over: null, clean: [] };

/** With motion turned off everything has long been done, and a slip is shown at its clearest. */
function playOf(log: Log, t: number, still: boolean, at: Pt | null, keep: Record<string, number>): Play {
  const since = (when?: number | null) => (when === undefined || when === null ? -1 : still ? 99 : Math.max(0, t - when));
  const oops = still && log.wrong ? 1.2 : since(log.wrong?.at);
  const slipped = log.wrong !== null && oops < OOPS_SECONDS;
  return {
    t,
    n: log.done.length,
    done: log.done.map((d) => d.i),
    ago: (i) => since(log.done.find((d) => d.i === i)?.at),
    last: since(log.done.at(-1)?.at),
    pick: log.pick?.i ?? -1,
    picked: since(log.pick?.at),
    wrong: slipped ? log.wrong!.i : -1,
    oops: slipped ? oops : -1,
    over: since(log.over),
    clean: log.clean,
    at,
    keep,
  };
}

/** The scene's picture on the shelf. */
export function ScenePoster({ scene, play }: { scene: Scene; play: Partial<Play> }) {
  const p = { ...REST, ...play };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
      <g transform={lookAt(scene.cam?.(p) ?? {})}>{scene.draw(p)}</g>
    </svg>
  );
}

const Finger = ({ x, y, t }: { x: number; y: number; t: number }) => {
  const press = 0.5 + 0.5 * swing(t, 1.1);
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={16 + press * 9} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={1 - press * 0.7} />
      <g transform={`translate(${x + 3} ${y + 5 + press * 6}) rotate(-14)`} stroke="#4A2C20" strokeWidth={2.4} strokeLinejoin="round" fill="#FFFFFF">
        <path d="M-5 26 V4 a5 5 0 0 1 10 0 V18 q0 -5 5 -5 q5 0 5 5 q0 -4 4.5 -4 q4.5 0 4.5 5 V32 q0 13 -13 13 h-5 q-7 0 -11 -7 l-7 -11 q-3 -5 1 -7 q3 -1.5 6 3z" />
      </g>
    </g>
  );
};

interface Props {
  scene: Scene;
  log: Log;
  /** The scene's clock in seconds; it is moved on from here, and read by the player. */
  clock: RefObject<number>;
  keep: Record<string, number>;
  paused?: boolean;
  still?: boolean;
  /** Counts out loud what was tapped. */
  counting?: boolean;
  onTap: (i: number, where: Pt) => void;
  /** The finger went from one point to another; the same point twice when it goes down. */
  onRub: (from: Pt, to: Pt) => void;
}

/** Plays one scene and passes on what the child touches. Give it a `key` per scene. */
export function EpisodeStage({ scene, log, clock, keep, paused = false, still = false, counting = false, onTap, onRub }: Props) {
  const [t, setT] = useState(0);
  const [finger, setFinger] = useState<Pt | null>(null);
  const held = useRef<Pt | null>(null);
  const world = useRef<SVGGElement>(null);

  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 4) return;
      // After a hidden tab or a hiccup, go on from the same moment.
      clock.current += Math.min(now - last, 100) / 1000;
      last = now;
      if (!still) setT(clock.current);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [paused, still, clock]);

  const p = playOf(log, still ? (scene.still ?? scene.min) : t, still, finger, keep);
  const open = !paused && log.over === null && log.pick === null;
  const spots = open ? (scene.spots?.(p) ?? []) : [];
  const rubs = open ? scene.rubs : undefined;

  /** A point of the screen in the scene's own units. */
  const point = (e: PointerEvent): Pt | null => {
    const m = world.current?.getScreenCTM();
    if (!m) return null;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [at.x, at.y];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    const at = point(e);
    if (!at || !rubs) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = at;
    setFinger(at);
    onRub(at, at);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!held.current || !rubs) return;
    const at = point(e);
    if (!at) return;
    onRub(held.current, at);
    held.current = at;
    setFinger(at);
  };
  const up = () => {
    held.current = null;
  };

  // A hand shows what to do when nothing has happened for a while.
  const touched = Math.max(scene.ready ?? 0, log.done.at(-1)?.at ?? 0, log.wrong?.at ?? 0);
  const idle = t - touched > HINT_AFTER;
  const nextRub = rubs?.find((r, i) => r.step === log.done.length && (log.clean[i] ?? 0) < 1);
  const nextSpot = spots.findIndex((_, i) => !log.done.some((d) => d.i === i));
  const hint: Pt | null = still || !open ? null : nextRub ? (idle && !finger ? [nextRub.x + swing(t, 1.4) * 18, nextRub.y] : null) : counting && idle && nextSpot >= 0 ? [spots[nextSpot].x, spots[nextSpot].y] : null;

  const newest = log.done.at(-1);
  const rise = ease(p.last, 0, 1);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`block h-full w-full select-none ${scene.rubs ? "touch-none" : "touch-manipulation"}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      data-scene
    >
      <g ref={world} transform={lookAt(scene.cam?.(p) ?? {})}>
        {scene.draw(p)}
        {counting && newest?.where && p.last < 1.6 && (
          <text x={newest.where[0]} y={mix(newest.where[1] - 14, newest.where[1] - 46, rise)} textAnchor="middle" fontSize={44} fontWeight={900} fill="#7C3AED" stroke="#FFFFFF" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round" opacity={1 - ease(p.last, 1.1, 1.6)} pointerEvents="none">
            {log.done.length}
          </text>
        )}
        {spots.map((s, i) => (
          <circle
            key={i}
            data-spot={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="transparent"
            className="cursor-pointer outline-none"
            role="button"
            tabIndex={0}
            aria-label={`${i + 1}`}
            onPointerDown={() => onTap(i, [s.x, s.y])}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              onTap(i, [s.x, s.y]);
            }}
          />
        ))}
        {hint && <Finger x={hint[0]} y={hint[1]} t={t} />}
      </g>
    </svg>
  );
}
