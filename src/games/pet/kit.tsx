"use client";

import { useCallback, useEffect, useRef } from "react";
import { speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Critter, type Pose, type Species } from "@/games/episodes/Critter";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import type { Line } from "@/voice/lines";

/** Which emoji are drawn as a whole animal that can move. */
const CRITTER_OF: Record<string, Species> = {
  "🐻": "bear",
  "🐰": "rabbit",
  "🐸": "frog",
  "🐶": "dog",
  "🐱": "cat",
  "🐼": "panda",
};

/** Timers that stop when the screen they belong to closes. */
export function useTimers() {
  const ids = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const all = ids.current;
    return () => all.forEach(clearTimeout);
  }, []);
  return useCallback((ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      ids.current.delete(id);
      fn();
    }, ms);
    ids.current.add(id);
  }, []);
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Says a line and resolves when it has been said: never sooner than a small
 * child can look at the picture (also with the voice off), never stuck.
 */
export function useTell() {
  const { t } = useI18n();
  return useCallback((l: Line, atLeast = 2200) => Promise.race([Promise.all([speakParts(t.line(l)), wait(atLeast)]), wait(14000)]).then(() => {}), [t]);
}

/** A friend met on a trip: a whole-body character when there is one, else its picture. */
export function Friend({ e, pose = "idle", sad = false, reduce, className = "" }: { e: string; pose?: Pose; sad?: boolean; reduce: boolean; className?: string }) {
  const species = CRITTER_OF[e];
  if (species)
    return (
      <span className={`block aspect-[5/7] ${className}`} aria-hidden>
        <Critter species={species} pose={pose} mood={sad ? "sad" : "happy"} reducedMotion={reduce} />
      </span>
    );
  return (
    <span className={`flex aspect-[5/7] items-end justify-center ${className}`} aria-hidden>
      <span className={`flex w-full [&_img]:h-auto [&_img]:w-full ${reduce ? "" : pose === "dance" || pose === "jump" ? "pet-dance" : "animate-bob"}`}>
        <Icon3D e={e} />
      </span>
    </span>
  );
}

/** What is being said, for parents reading along. */
export function Bubble({ children }: { children: string }) {
  return (
    <p className="pointer-events-none relative max-w-md rounded-3xl bg-white/95 px-4 py-2 text-center text-base leading-snug font-extrabold text-slate-700 shadow-md sm:text-xl short:max-w-xl short:py-1 short:text-base">
      {children}
    </p>
  );
}
