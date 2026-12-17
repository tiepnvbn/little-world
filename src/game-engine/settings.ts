"use client";

import { useMemo, useSyncExternalStore } from "react";
import { readKey, subscribeKey, writeKey } from "@/services/storage/local-store";
import type { AgeGroup } from "./types";
import { ageGroupFromBirth, isValidBirth, type BirthMonth } from "./age";
import type { VoiceGender } from "@/voice/catalog";
import { textLang, type LangMode } from "@/i18n/lang";
import { ui } from "@/i18n/ui";
import { talk } from "@/voice/speech";
import { DEFAULT_THEME, type ThemeId } from "./themes";

export type MotionPref = "system" | "reduce" | "full";

export type VoiceSpeed = 0.75 | 0.85 | 1;
export const VOICE_SPEEDS: { value: VoiceSpeed; label: string }[] = [
  { value: 0.75, label: "Chậm" },
  { value: 0.85, label: "Vừa" },
  { value: 1, label: "Bình thường" },
];

export interface ChildProfile {
  /** Local id for now; becomes the Supabase `children.id` later. */
  id: string;
  nickname: string;
  avatar: string;
  /** Age group the games play at. Worked out from `birth` when it is set. */
  age: AgeGroup;
  /** Month and year of birth, so the age group moves up by itself; null = the parent picks the age. */
  birth: BirthMonth | null;
}

export interface Settings {
  child: ChildProfile;
  /** Sound effects (taps, correct/wrong chimes, animal clips). Independent of `voice`. */
  sound: boolean;
  /** Spoken Vietnamese instructions (pre-recorded voice clips). Independent of `sound`. */
  voice: boolean;
  /** Which recorded voice reads the instructions. */
  voiceGender: VoiceGender;
  /** Vietnamese, English or bilingual (Vietnamese instructions + English words). */
  language: LangMode;
  /** Reading speed of the voice: 1 = as recorded, lower = slower (pitch is kept). */
  voiceSpeed: VoiceSpeed;
  motion: MotionPref;
  /** A parent went through the first-run setup (name, age, language). */
  onboarded: boolean;
  /** Daily play limit in minutes; 0 = no limit. */
  dailyLimit: number;
  /** Minutes in one sitting before Gấu Nhỏ says goodnight (session.ts); 0 = no limit. */
  sessionLimit: number;
  /** On opening the app, the game to play next (nextUp.ts) starts by itself after a short countdown. */
  autoStart: boolean;
  /** Hide skill games outside the child's ages instead of listing them last. */
  hideOutOfAge: boolean;
  /** Each game gets a step harder or easier with the child's results. */
  adaptive: boolean;
  /** The look the parent picked for the home screen. */
  theme: ThemeId;
  /** Switch to a holiday look (Christmas, Tết...) by itself around the holiday. */
  seasonal: boolean;
  /** This year's holiday (e.g. "christmas-2026") the parent switched back from. */
  skipSeason: string | null;
  /** A holiday look picked by hand; it only lasts that day. */
  holidayPick: { theme: ThemeId; day: string } | null;
}

export const DAILY_LIMITS = [0, 15, 20, 30, 45, 60];

export const DEFAULT_SETTINGS: Settings = {
  child: { id: "local-child", nickname: "Bé", avatar: "🐻", age: 3, birth: null },
  sound: true,
  voice: true,
  voiceGender: "female",
  language: "vi",
  voiceSpeed: 0.85,
  motion: "system",
  onboarded: false,
  dailyLimit: 0,
  sessionLimit: 20,
  autoStart: true,
  hideOutOfAge: false,
  adaptive: true,
  theme: DEFAULT_THEME,
  seasonal: true,
  skipSeason: null,
  holidayPick: null,
};

const KEY = "settings";

function normalize(s: Partial<Settings> | null | undefined, now: Date): Settings {
  const child = { ...DEFAULT_SETTINGS.child, ...(s?.child ?? {}) };
  if (!isValidBirth(child.birth, now)) child.birth = null;
  if (child.birth) child.age = ageGroupFromBirth(child.birth, now);
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    child,
    // Families who saved settings before the first-run setup existed skip it.
    onboarded: s?.onboarded ?? s != null,
  };
}

let memo: { raw: unknown; month: number; value: Settings } | null = null;

export function getSettings(): Settings {
  const raw = readKey<Partial<Settings> | null>(KEY, null);
  const now = new Date();
  // Re-read each new month too, so a birthday moves the child up a group.
  const month = now.getFullYear() * 12 + now.getMonth();
  if (!memo || memo.raw !== raw || memo.month !== month) memo = { raw, month, value: normalize(raw, now) };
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
// The server (and the precached page) render the home screen; first-run setup appears once on the device.
const SERVER_SETTINGS: Settings = { ...DEFAULT_SETTINGS, onboarded: true };
const getServer = () => SERVER_SETTINGS;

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

/** The parent's language choice (vi / en / bi). */
export function useLangMode(): LangMode {
  return useSettings().language;
}

/** Voice lines and on-screen text for the current language mode. */
export function useI18n() {
  const mode = useLangMode();
  return useMemo(() => ({ mode, t: talk(mode), ui: ui(textLang(mode)), lang: textLang(mode) }), [mode]);
}
