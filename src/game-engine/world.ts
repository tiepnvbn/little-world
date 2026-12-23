import type { LangMode } from "@/i18n/lang";

/**
 * "Thế giới của bé": the places on the home-screen map. Each place gathers the
 * lessons about it in up to three layers: learn the words, the "find it" game,
 * and a role-play. New content belongs to a place (or to a skill corner), so
 * the app grows as a world, not as a pile of games.
 */
export interface Place {
  id: string;
  title: string;
  en: string;
  icon: string;
  theme: { bg: string; accent: string };
  /** Game ids for each layer; a missing layer is simply not shown. */
  learn?: string;
  find?: string;
  play?: string;
  /** Planned but not built yet: shown greyed, says "coming soon". */
  soon?: boolean;
  /** Free for every family. Other places need the full "world" pack. */
  free?: boolean;
}

export const PLACES: Place[] = [
  { id: "home", title: "Nhà của bé", en: "My Home", icon: "🏠", theme: { bg: "#E8F5E9", accent: "#43A047" }, learn: "home-rooms", find: "home-rooms", play: "home-day", free: true },
  { id: "market", title: "Siêu thị", en: "The Supermarket", icon: "🛒", theme: { bg: "#FFF3E0", accent: "#EF6C00" }, learn: "supermarket", find: "supermarket", play: "shopping-trip" },
  { id: "body", title: "Cơ thể của bé", en: "My Body", icon: "🧒", theme: { bg: "#FFF0E0", accent: "#F28C38" }, learn: "body-parts", find: "body-parts", free: true },
  { id: "school", title: "Trường mầm non", en: "Kindergarten", icon: "🏫", theme: { bg: "#E3F2FD", accent: "#1E88E5" }, learn: "kindergarten", find: "kindergarten", play: "school-day" },
  { id: "park", title: "Công viên", en: "The Park", icon: "🌳", theme: { bg: "#F1F8E9", accent: "#7CB342" }, learn: "park", find: "park", play: "park-day" },
  { id: "doctor", title: "Phòng khám", en: "The Doctor", icon: "🩺", theme: { bg: "#FCE4EC", accent: "#D81B60" }, learn: "clinic", find: "clinic", play: "doctor-visit" },
];

export type Layer = "learn" | "find" | "play";
export const LAYERS: Layer[] = ["learn", "find", "play"];

/** Games that live on the map; the home screen does not list them again. */
export const WORLD_GAME_IDS = new Set(PLACES.flatMap((p) => [p.learn, p.find, p.play]).filter((id): id is string => !!id));

/** Link to a layer; the find layer opens the lesson straight in "find it" mode. */
export function layerHref(place: Place, layer: Layer): string | null {
  const id = place[layer];
  if (!id) return null;
  return layer === "find" ? `/games/${id}?mode=find` : `/games/${id}`;
}

export function placeTitle(place: Place, mode: LangMode): string {
  return mode === "en" ? place.en : place.title;
}

/** Lessons read `?mode=find` to open in the find layer. Client only. */
export function startsInFind(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("mode") === "find";
}

/** Steps of the twelve-week path to first grade: the heart of the full pack. */
export const PATH_GAME_IDS = ["path-review", "path-sound", "path-build", "path-write", "path-math", "path-story", "path-check", "path-test"];

/**
 * Games outside the map that are part of the full pack ("lộ trình đầy đủ"):
 * the twelve-week path, the ready-for-school row, the story books and the kitchen.
 */
export const PACK_GAMES = new Set([...PATH_GAME_IDS, "vn-letters", "tone-marks", "count-20", "read-words", "add-take", "stories", "kitchen"]);

/**
 * Free games: every other skill and creative game, and the places marked free.
 * Lessons of a paid place and the pack games need the full pack (or the free week).
 */
export function isGameFree(gameId: string): boolean {
  return !PACK_GAMES.has(gameId) && !PLACES.some((p) => !p.free && [p.learn, p.find, p.play].includes(gameId));
}

/** The place a game belongs to, if any. */
export function placeOfGame(gameId: string): Place | undefined {
  return PLACES.find((p) => [p.learn, p.find, p.play].includes(gameId));
}
