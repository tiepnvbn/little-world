"use client";

import { useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import type { AgeGroup } from "./types";
import type { VoiceGender } from "@/voice/catalog";

export type MotionPref = "system" | "reduce" | "full";

export interface ChildProfile {
  /** Local id for now; becomes the Supabase `children.id` later. */
  id: string;
  nickname: string;
  avatar: string;
  age: AgeGroup;
}

export interface Settings {
  child: ChildProfile;
  /** Sound effects (taps, correct/wrong chimes, animal clips). Independent of `voice`. */
  sound: boolean;
  /** Spoken Vietnamese instructions (pre-recorded voice clips). Independent of `sound`. */
  voice: boolean;
  /** Which recorded voice reads the instructions. */
  voiceGender: VoiceGender;
  motion: MotionPref;
}

export const DEFAULT_SETTINGS: Settings = {
  child: { id: "local-child", nickname: "Bé", avatar: "🐻", age: 3 },
  sound: true,
  voice: true,
  voiceGender: "female",
  motion: "system",
};

const KEY = "settings";

function normalize(s: Partial<Settings> | null | undefined): Settings {
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    child: { ...DEFAULT_SETTINGS.child, ...(s?.child ?? {}) },
  };
}

let memo: { raw: unknown; value: Settings } | null = null;

export function getSettings(): Settings {
  const raw = readKey<Partial<Settings> | null>(KEY, null);
  if (!memo || memo.raw !== raw) memo = { raw, value: normalize(raw) };
  return memo.value;
}

export function updateSettings(patch: Partial<Omit<Settings, "child">> & { child?: Partial<ChildProfile> }) {
  const cur = getSettings();
  writeKey<Settings>(KEY, {
    ...cur,
    ...patch,
    child: { ...cur.child, ...(patch.child ?? {}) },
  });
}

const subscribe = (cb: () => void) => subscribeKey(KEY, cb);
const getServer = () => DEFAULT_SETTINGS;

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, getServer);
}

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Resolves the motion preference against the OS setting. */
export function useReducedMotion(): boolean {
  const { motion } = useSettings();
  const systemReduce = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  if (motion === "reduce") return true;
  if (motion === "full") return false;
  return systemReduce;
}
