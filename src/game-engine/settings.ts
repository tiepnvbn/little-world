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

/** Id of the first child on a device (every device had exactly one before brothers and sisters could be added). */
export const DEFAULT_CHILD_ID = "local-child";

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
  /** The child playing now. */
  child: ChildProfile;
  /** Brothers and sisters on the same device, not playing now. Each keeps their own progress (keyed by id). */
  others: ChildProfile[];
  /** Sound effects (taps, correct/wrong chimes, animal clips). Independent of `voice`. */
  sound: boolean;
  /** Spoken Vietnamese instructions (pre-recorded voice clips). Independent of `sound`. */
  voice: boolean;
  /** Which recorded voice reads the instructions. */
  voiceGender: VoiceGender;
  /** Vietnamese, English or bilingual (Vietnamese instructions + English words). */
  language: LangMode;
  /**
   * Download the voice for offline play on mobile data too. Off: only on Wi-Fi (where the
   * browser tells; iPhones do not, so there it always downloads).
   */
  voiceOnData: boolean;
  /** Reading speed of the voice: 1 = as recorded, lower = slower (pitch is kept). */
  voiceSpeed: VoiceSpeed;
  motion: MotionPref;
  /** A parent went through the first-run setup (name, age, language). */
  onboarded: boolean;
  /** Daily play limit in minutes; 0 = no limit. */
  dailyLimit: number;
  /** Minutes in one sitting before Gấu Nhỏ says goodnight (session.ts); 0 = no limit. */
  sessionLimit: number;
  /**
   * Play on by itself: open the suggested game a few seconds after the app opens, start the next
   * round and the next game after a countdown. Off by default (a child who does not tap should not
   * be carried from game to game); replaces the older `autoStart`, which was on by default.
   */
  autoPlay: boolean;
  /** Hide skill games outside the child's ages instead of listing them last. */
  hideOutOfAge: boolean;
  /** Show every game in the play corner at once, by area, instead of only those the child has met on the map. */
  showAllGames: boolean;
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
  child: { id: DEFAULT_CHILD_ID, nickname: "Bé", avatar: "🐻", age: 3, birth: null },
  others: [],
  sound: true,
  voice: true,
  voiceGender: "female",
  language: "vi",
  voiceSpeed: 0.85,
  voiceOnData: false,
  motion: "system",
  onboarded: false,
  dailyLimit: 0,
  sessionLimit: 20,
  autoPlay: false,
  hideOutOfAge: false,
  showAllGames: false,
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
  // The older `autoStart` (on by default) is dropped: every family starts with play-on off.
  const { autoStart: _old, ...rest } = (s ?? {}) as Partial<Settings> & { autoStart?: boolean };
  void _old;
  const others = (Array.isArray(s?.others) ? s.others : [])
    .filter((c): c is ChildProfile => !!c && typeof c.id === "string" && c.id !== child.id)
    .map((c) => {
      const o = { ...DEFAULT_SETTINGS.child, ...c };
      if (!isValidBirth(o.birth, now)) o.birth = null;
      if (o.birth) o.age = ageGroupFromBirth(o.birth, now);
      return o;
    });
  return {
    ...DEFAULT_SETTINGS,
    ...rest,
    child,
    others,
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

/** Every child on this device, the one playing now first. */
export function allChildren(s: Settings = getSettings()): ChildProfile[] {
  return [s.child, ...s.others];
}

/** Hands the device to another child: their own age, name, character and progress. */
export function switchChild(id: string) {
  const cur = getSettings();
  const next = cur.others.find((c) => c.id === id);
  if (!next) return;
  writeKey<Settings>(KEY, { ...cur, child: next, others: [cur.child, ...cur.others.filter((c) => c.id !== id)] });
}

/** Adds a brother or sister (not playing yet). Returns their id. */
export function addChild(profile: Omit<ChildProfile, "id">): string {
  const cur = getSettings();
  const id = `child-${Date.now().toString(36)}`;
  writeKey<Settings>(KEY, { ...cur, others: [...cur.others, { ...profile, id }] });
  return id;
}

/** Removes a child who is not playing now from the list (their saved progress stays until "Xoá dữ liệu"). */
export function removeChild(id: string) {
  const cur = getSettings();
  writeKey<Settings>(KEY, { ...cur, others: cur.others.filter((c) => c.id !== id) });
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
