"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { playMelody, playSfx } from "@/game-engine/audio";
import { useTimers } from "./kit";
import { Ball, BathTub, HEAD, PetFigure, Shower } from "./PetFigure";
import type { PetKind } from "@/services/comeback/companion";

/**
 * Looking after the pet with the child's own hands: rub the mud off in the
 * bath, throw the ball, stroke it to sleep. Each is drawn in the pet's own
 * box (or across the yard for the ball) and calls `onDone` when finished.
 */
interface CareProps {
  kind: PetKind;
  stage: number;
  reduce: boolean;
  onDone: () => void;
}

/** Mud splashes in % of the pet's box: around the edge of its head, clear of the eyes and mouth. */
const MUD_AT = [[-0.62, -0.55], [0.1, -0.78], [0.66, -0.5], [-0.8, 0.28], [0.8, 0.3]] as const;
const mudOf = (stage: number) => MUD_AT.map(([x, y]) => [50 + (x * HEAD[stage].r) / 2, (HEAD[stage].y + y * HEAD[stage].r) / 2] as const);
/** In the tub the pet sits up, so the water hides its body and not its face (% of its box). */
const SIT_UP = [20, 12, 8, 4];
const SCRUBS = 4;

export function MudSpots({ stage, left }: { stage: number; left?: number[] }) {
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {mudOf(stage).map(([x, y], i) => (
        <g key={i} opacity={left ? left[i] / SCRUBS : 0.8} transform={`rotate(${i * 50} ${x} ${y})`} fill="#7A5230">
          <ellipse cx={x} cy={y} rx="5" ry="3.6" />
          <circle cx={x + 5} cy={y + 2.5} r="1.5" />
          <circle cx={x - 4} cy={y - 3.2} r="1.2" />
        </g>
      ))}
    </svg>
  );
}

/** Rub each patch of mud away, then the shower rinses the foam. */
export function Bath({ kind, stage, reduce, onDone }: CareProps) {
  const [left, setLeft] = useState<number[]>(MUD_AT.map(() => SCRUBS));
  const live = useRef({ left: MUD_AT.map(() => SCRUBS), last: [0, 0] });
  const after = useTimers();
  const clean = left.every((n) => n <= 0);

  const rub = (e: PointerEvent<HTMLElement>) => {
    const l = live.current;
    l.last = [e.clientX, e.clientY];
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    const y = ((e.clientY - box.top) / box.height) * 100 + SIT_UP[stage];
    // A small finger is not exact: the nearest patch close by gets rubbed.
    const near = mudOf(stage).map(([mx, my], i) => ({ i, d: Math.hypot(mx - x, my - y) }))
      .filter(({ i, d }) => l.left[i] > 0 && d < 24)
      .sort((a, b) => a.d - b.d)[0];
    if (!near) return;
    l.left[near.i]--;
    setLeft([...l.left]);
    if (l.left[near.i] > 0) return;
    playSfx("pop");
    if (l.left.some((n) => n > 0)) return;
    playSfx("whoosh");
    after(2600, onDone);
  };

  return (
    <div className="absolute inset-0">
      {clean && <Shower reduce={reduce} />}
      <div className="absolute inset-0" style={{ transform: `translateY(-${SIT_UP[stage]}%)` }}>
        <PetFigure kind={kind} stage={stage} pose="bath" className="h-full w-full" />
        <MudSpots stage={stage} left={left} />
        {/* Foam where the child has rubbed. */}
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {mudOf(stage).map(([x, y], i) => {
            const k = clean ? 0 : 1 - left[i] / SCRUBS;
            return (
              <g key={i} fill="#fff" stroke="#BAE6FD" strokeWidth="0.8" opacity={k} className="transition-opacity duration-500">
                <circle cx={x - 5} cy={y + 1} r={5 * k} />
                <circle cx={x + 4} cy={y - 2} r={6 * k} />
                <circle cx={x + 2} cy={y + 5} r={4.5 * k} />
              </g>
            );
          })}
        </svg>
      </div>
      <BathTub reduce={reduce} />
      <button
        type="button"
        aria-label="🧽"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          rub(e);
        }}
        onPointerMove={(e) => {
          const [x, y] = live.current.last;
          if ((e.buttons || e.pointerType === "touch") && Math.hypot(e.clientX - x, e.clientY - y) > 14) rub(e);
        }}
        className="pointer-events-auto absolute -inset-[10%] touch-none"
      />
    </div>
  );
}

const THROWS = 3;

/** Tap the grass: the ball lands there, the pet runs for it and brings it back. Three throws make a game. */
export function Fetch({ kind, stage, reduce, size, onCatch, onDone }: CareProps & { size: string; onCatch: () => void }) {
  const [ball, setBall] = useState({ x: 50, y: 88 });
  const [pet, setPet] = useState({ x: 50, run: false, left: false, joy: false });
  const live = useRef({ busy: false, n: 0 });
  const after = useTimers();

  const toss = (e: PointerEvent<HTMLElement>) => {
    const l = live.current;
    if (l.busy) return;
    l.busy = true;
    l.n++;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(86, Math.max(14, ((e.clientX - box.left) / box.width) * 100));
    playSfx("whoosh");
    setBall({ x, y: 92 });
    after(350, () => setPet({ x, run: true, left: x < 50, joy: false }));
    after(1250, () => {
      setPet({ x, run: false, left: x < 50, joy: true });
      onCatch();
    });
    after(1950, () => {
      setPet({ x: 50, run: true, left: x > 50, joy: false });
      setBall({ x: 50, y: 92 });
    });
    after(2850, () => {
      setPet({ x: 50, run: false, left: false, joy: true });
      l.busy = false;
      if (l.n >= THROWS) {
        l.busy = true;
        after(900, onDone);
      }
    });
  };

  return (
    <button type="button" aria-label="⚽" onPointerDown={toss} className="pointer-events-auto absolute inset-x-[-1rem] inset-y-0 touch-none">
      <span className="absolute bottom-0 aspect-square -translate-x-1/2 transition-[left] duration-[900ms] ease-in-out" style={{ left: `${pet.x}%`, width: size }}>
        <span className={`block h-full w-full ${pet.run ? "pet-trot" : pet.joy && !reduce ? "pet-jump" : ""}`}>
          <PetFigure kind={kind} stage={stage} pose={pet.run ? "walk" : pet.joy ? "happy" : "idle"} className="h-full w-full" style={pet.left ? { transform: "scaleX(-1)" } : undefined} />
        </span>
      </span>
      <span className="absolute w-[max(9cqmin,2.8rem)] -translate-x-1/2 -translate-y-1/2 transition-all duration-[850ms] ease-out" style={{ left: `${ball.x}%`, top: `${ball.y}%` }}>
        <Ball className="w-full" />
      </span>
    </button>
  );
}

/** Brahms' lullaby (public domain): [note, beats]. */
const LULLABY: [number, number][] = [
  [329.63, 0.5], [329.63, 0.5], [392, 2], [329.63, 0.5], [329.63, 0.5], [392, 2],
  [329.63, 0.5], [392, 0.5], [523.25, 1], [493.88, 1.5], [440, 0.5], [440, 1], [392, 1],
  [293.66, 0.5], [329.63, 0.5], [349.23, 1], [293.66, 1], [293.66, 0.5], [329.63, 0.5], [349.23, 2],
];

const notes = (tune: [number, number][], beat: number) => {
  let at = 0;
  return tune.map(([freq, beats]) => {
    const n = { freq, start: at, dur: beats * beat };
    at += beats * beat;
    return n;
  });
};

const STROKES = 4;

/** Night falls, a lullaby plays; stroke the pet and it drifts off, naps a little and wakes up fresh. */
export function Nap({ kind, stage, reduce, onDone, children }: CareProps & { children?: ReactNode }) {
  const [n, setN] = useState(0);
  const last = useRef([0, 0]);
  const after = useTimers();
  const asleep = n >= STROKES;

  useEffect(() => {
    let stop = () => {};
    // After the line that opens the nap has been said.
    const id = setTimeout(() => (stop = playMelody(notes(LULLABY, 0.62)).stop), 4200);
    return () => {
      clearTimeout(id);
      stop();
    };
  }, []);

  const stroke = (e: PointerEvent) => {
    last.current = [e.clientX, e.clientY];
    if (n >= STROKES) return;
    setN(n + 1);
    if (n + 1 === STROKES) after(5200, onDone);
  };
  return (
    <>
      <span className="pointer-events-none fixed inset-0 bg-[#101A4A] transition-opacity duration-1000" style={{ opacity: 0.35 + (n / STROKES) * 0.25 }} aria-hidden />
      <div className="absolute inset-0">
        {/* A round bed under the pet. */}
        <svg viewBox="0 0 200 70" className="absolute inset-x-[-14%] bottom-[-10%] w-[128%]" aria-hidden>
          <ellipse cx="100" cy="42" rx="96" ry="26" fill="#C084FC" />
          <ellipse cx="100" cy="34" rx="78" ry="17" fill="#EBD5FF" />
        </svg>
        <PetFigure kind={kind} stage={stage} pose={asleep ? "sleep" : n > 1 ? "happy" : "idle"} className="absolute inset-0 h-full w-full" />
        {asleep &&
          !reduce &&
          [0, 1, 2].map((i) => (
            <span key={i} className="animate-zzz absolute top-[4%] right-[4%] text-3xl font-black text-indigo-100" style={{ animationDelay: `${i * 0.9}s` }} aria-hidden>
              z
            </span>
          ))}
        {children}
        <button
          type="button"
          aria-label="💜"
          onPointerDown={stroke}
          onPointerMove={(e) => {
            const [x, y] = last.current;
            if ((e.buttons || e.pointerType === "touch") && Math.hypot(e.clientX - x, e.clientY - y) > 45) stroke(e);
          }}
          className="pointer-events-auto absolute inset-0 touch-none"
        />
      </div>
    </>
  );
}

/** A cheerful tune for the dance trick and the rainbow party (Ode to Joy, public domain). */
const JOY: [number, number][] = [
  [329.63, 1], [329.63, 1], [349.23, 1], [392, 1], [392, 1], [349.23, 1], [329.63, 1], [293.66, 1],
  [261.63, 1], [261.63, 1], [293.66, 1], [329.63, 1], [329.63, 1.5], [293.66, 0.5], [293.66, 2],
];
export const playJoy = () => playMelody(notes(JOY, 0.3));
