"use client";

import dynamic from "next/dynamic";
import type { GameComponent } from "./types";
import { LoadingBear } from "@/components/kids-ui/LoadingBear";

/**
 * Lazy-loaded game components keyed by registry id. Each game is its own
 * chunk so the home screen stays light; the service worker caches them for
 * offline play.
 */

export const GAME_COMPONENTS: Record<string, GameComponent> = {
  "animal-sounds": dynamic(() => import("@/games/animal-sounds/AnimalSounds"), { ssr: false, loading: () => <LoadingBear /> }),
  "color-matching": dynamic(() => import("@/games/color-matching/ColorMatching"), { ssr: false, loading: () => <LoadingBear /> }),
  counting: dynamic(() => import("@/games/counting/Counting"), { ssr: false, loading: () => <LoadingBear /> }),
  "shape-puzzle": dynamic(() => import("@/games/puzzles/ShapePuzzle"), { ssr: false, loading: () => <LoadingBear /> }),
  drawing: dynamic(() => import("@/games/drawing/MagicDrawing"), { ssr: false, loading: () => <LoadingBear /> }),
  abc: dynamic(() => import("@/games/alphabet/AbcBoard"), { ssr: false, loading: () => <LoadingBear /> }),
  "find-letter": dynamic(() => import("@/games/alphabet/FindLetter"), { ssr: false, loading: () => <LoadingBear /> }),
};

/** Warm the chunks in idle time so every game works offline after one visit. */
export function preloadAllGames() {
  void import("@/games/animal-sounds/AnimalSounds");
  void import("@/games/color-matching/ColorMatching");
  void import("@/games/counting/Counting");
  void import("@/games/puzzles/ShapePuzzle");
  void import("@/games/drawing/MagicDrawing");
  void import("@/games/alphabet/AbcBoard");
  void import("@/games/alphabet/FindLetter");
}
