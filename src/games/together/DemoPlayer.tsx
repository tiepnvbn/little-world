"use client";

import { useEffect, useState } from "react";
import type { Demo, Pose } from "./demos";
import { Figure, type FigureName } from "./Figures";

/**
 * Plays a demo storyboard (demos.ts) in a loop: each frame slides the actors
 * to their new place, and a big caption counts along. With reduced motion it
 * shows the last frame, still.
 */
export function DemoPlayer({ demo, reduce, className = "" }: { demo: Demo; reduce: boolean; className?: string }) {
  const [step, setStep] = useState(reduce ? demo.frames.length - 1 : 0);

  useEffect(() => {
    if (reduce) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % demo.frames.length), demo.frames[step].ms);
    return () => clearTimeout(id);
  }, [step, demo, reduce]);

  // Each actor's pose: its start, then every frame up to this one applied in turn.
  const poses: Record<string, { e: string } & Pose> = {};
  for (const [id, a] of Object.entries(demo.actors)) poses[id] = { ...a };
  for (let i = 0; i <= step; i++) for (const [id, p] of Object.entries(demo.frames[i].at)) poses[id] = { ...poses[id], ...p };
  const ms = Math.min(demo.frames[step].ms * 0.85, 700);
  const label = demo.frames[step].label;

  return (
    <div className={`@container relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-sky-100 to-lime-100 ${className}`} aria-hidden>
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-lime-200/70" />
      {Object.entries(poses).map(([id, p]) => (
        <span
          key={id}
          className="absolute leading-none select-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: `${p.size ?? 15}cqw`,
            opacity: p.o ?? 1,
            filter: p.f,
            transform: `translate(-50%, -50%) rotate(${p.r ?? 0}deg)${p.flip ? " scaleX(-1)" : ""}`,
            transition: `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out, transform ${ms}ms ease-in-out, opacity ${ms}ms, font-size ${ms}ms`,
          }}
        >
          {p.e.startsWith("@") ? (
            <Figure name={p.e.slice(1).split(":")[0] as FigureName} pose={p.e.split(":")[1] ?? "stand"} />
          ) : p.e === "#table" ? (
            <span className="block h-[0.12em] w-[1em] rounded-full bg-amber-700 shadow-md" />
          ) : p.e === "#swatch" ? (
            <span className="block size-[1em] rounded-full border-4 border-white bg-red-500 shadow-md" />
          ) : (
            p.e
          )}
        </span>
      ))}
      {label && (
        <span key={label} className="animate-pop absolute top-[6%] right-[5%] grid size-[16cqw] max-h-24 max-w-24 place-items-center rounded-full bg-white text-[8cqw] font-black text-amber-600 shadow-lg">
          {label}
        </span>
      )}
    </div>
  );
}
